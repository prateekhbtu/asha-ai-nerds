"""
Voice API Router - Gemini STT/TTS and Voice Processing

The whole voice pipeline runs on Google's Gemini API (no Whisper, FFmpeg or
browser SpeechSynthesis):
1. /transcribe - Audio transcription using Gemini audio understanding (STT)
2. /tts        - Text-to-speech using native Gemini voices
3. /chat       - AI chat with ASHA Didi
4. /process    - Combined voice processing (transcribe + extract data)
5. /log        - Log voice interactions
6. /history    - Get chat history
"""

from typing import Optional, List
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from pydantic import BaseModel

from app.core.database import get_db
from app.core.config import get_settings
from app.core.security import get_current_user, get_current_user_optional
from app.apps.users.models import User
from app.apps.ai.service import gemini_service, GeminiError

router = APIRouter(prefix="/voice", tags=["Voice"])

settings = get_settings()

# Map audio file extensions to Gemini-supported MIME types.
# Gemini accepts: WAV, MP3, AIFF, AAC, OGG, FLAC. The frontend converts
# recordings to WAV before upload, so WAV is the common case.
AUDIO_MIME_TYPES = {
    '.wav': 'audio/wav',
    '.mp3': 'audio/mp3',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac',
    '.aac': 'audio/aac',
    '.aiff': 'audio/aiff',
    '.m4a': 'audio/aac',
}


def resolve_audio_mime(filename: Optional[str], content_type: Optional[str]) -> str:
    """Pick a Gemini-supported audio MIME type from the upload metadata."""
    if content_type and content_type in AUDIO_MIME_TYPES.values():
        return content_type
    ext = Path(filename or '').suffix.lower()
    return AUDIO_MIME_TYPES.get(ext, 'audio/wav')


# ============================================================================
# Request/Response Models
# ============================================================================

class TranscriptionResponse(BaseModel):
    transcript: str
    language: str
    confidence: float = 0.0
    duration: float = 0.0


class TTSRequest(BaseModel):
    text: str
    language: str = "hi"
    voice: Optional[str] = None


class ChatRequest(BaseModel):
    message: str
    conversation_history: List[dict] = []
    language: str = "hi"
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    message: str
    isEmergency: bool = False
    intent: Optional[str] = None
    category: Optional[str] = None


class ChatLogRequest(BaseModel):
    user_message: str
    ai_response: str
    language_used: str = "hi"
    is_emergency: bool = False
    beneficiary_id: Optional[str] = None
    intent: Optional[str] = None
    category: Optional[str] = None


class ChatLogResponse(BaseModel):
    id: str
    logged_at: str


# ============================================================================
# Transcription Endpoint
# ============================================================================

@router.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe_audio(
    audio: UploadFile = File(..., description="Audio file to transcribe"),
    language: Optional[str] = Form(None, description="Language code (hi, en, etc.)"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """
    Transcribe audio using Gemini's audio understanding (STT).

    Preferred input format is WAV (the frontend converts recordings to WAV
    before upload). Also accepts: mp3, ogg, flac, aac, aiff, m4a.
    Max file size: 20MB (Gemini inline request limit).
    """
    print(f"[Transcribe] Received file: {audio.filename}, size: {audio.size}, type: {audio.content_type}")

    # Read file
    try:
        audio_data = await audio.read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read audio file: {str(e)}")

    if len(audio_data) == 0:
        raise HTTPException(status_code=400, detail="Audio file is empty")

    if len(audio_data) > 20 * 1024 * 1024:  # 20MB max (Gemini inline limit)
        raise HTTPException(status_code=400, detail="Audio file too large (max 20MB)")

    mime_type = resolve_audio_mime(audio.filename, audio.content_type)
    print(f"[Transcribe] {len(audio_data)} bytes, mime={mime_type}, language={language}")

    try:
        transcript = await gemini_service.transcribe_audio(
            audio_data, mime_type=mime_type, language=language
        )
    except GeminiError as e:
        print(f"[Transcribe] Gemini error: {e}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        print(f"[Transcribe] Error: {e}")
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")

    transcript = (transcript or "").strip()
    if not transcript:
        raise HTTPException(
            status_code=400,
            detail="No speech detected. Please speak clearly and try again.",
        )

    print(f"[Transcribe] Result: {transcript[:120]}")

    # Normalize the language label back to a short code for the client.
    detected_language = (language or "hi").split('-')[0].lower()

    return TranscriptionResponse(
        transcript=transcript,
        language=detected_language,
        confidence=0.9,
        duration=0.0,
    )


# ============================================================================
# Text-to-Speech Endpoint
# ============================================================================

@router.post("/tts")
async def text_to_speech(
    request: TTSRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """
    Convert text to speech using native Gemini TTS voices.
    Returns a WAV audio stream that the frontend can play directly.
    """
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    try:
        wav_bytes = await gemini_service.synthesize_speech(
            request.text, language=request.language, voice=request.voice
        )
    except GeminiError as e:
        print(f"[TTS] Gemini error: {e}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        print(f"[TTS] Error: {e}")
        raise HTTPException(status_code=500, detail=f"Speech synthesis failed: {str(e)}")

    return Response(
        content=wav_bytes,
        media_type="audio/wav",
        headers={"Cache-Control": "no-store"},
    )


# ============================================================================
# Chat Endpoint
# ============================================================================

@router.post("/chat", response_model=ChatResponse)
async def chat_with_asha_didi(
    request: ChatRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """
    Chat with ASHA Didi AI assistant.
    Supports both Hindi and English.
    Automatically detects emergencies and provides appropriate responses.
    """
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    
    # Normalize language
    lang = request.language.lower().strip()
    if lang in ['hindi', 'hi-in']:
        lang = 'hi'
    elif lang in ['english', 'en-us']:
        lang = 'en'
    request.language = lang
    
    print(f"[Chat] Message: {request.message[:50]}... Language: {request.language}")
    
    try:
        # Get AI response
        result = await gemini_service.chat_with_asha_didi(
            user_message=request.message,
            conversation_history=request.conversation_history,
            language=request.language
        )
        
        return ChatResponse(
            message=result.get("message", ""),
            isEmergency=result.get("isEmergency", False),
            intent=result.get("intent"),
            category=result.get("category")
        )
        
    except Exception as e:
        print(f"[Chat] Error: {e}")
        fallback = (
            "माफ़ करें, अभी कुछ तकनीकी समस्या है। कृपया थोड़ी देर बाद कोशिश करें।"
            if request.language == "hi" else
            "Sorry, there is a technical issue. Please try again later."
        )
        return ChatResponse(
            message=fallback,
            isEmergency=False,
            intent=None,
            category=None
        )


# ============================================================================
# Voice Processing Endpoint (Transcribe + Extract Data)
# ============================================================================

@router.post("/process")
async def process_voice(
    audio: Optional[UploadFile] = File(None, description="Audio file to process"),
    transcription: Optional[str] = Form(None, description="Pre-transcribed text"),
    language: str = Form("hi", description="Language code"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """
    Process voice recording:
    - Option A: Upload audio file → transcribe → extract data
    - Option B: Submit transcription → extract data
    """
    result_transcription = transcription
    
    # If audio file provided, transcribe it first
    if audio and audio.filename:
        print(f"[Process] Transcribing audio file: {audio.filename}")
        transcribe_response = await transcribe_audio(audio, language, current_user)
        result_transcription = transcribe_response.transcript
    
    if not result_transcription or not result_transcription.strip():
        raise HTTPException(status_code=400, detail="No transcription provided or detected")
    
    print(f"[Process] Extracting data from: {result_transcription[:100]}...")
    
    # Extract structured data
    try:
        extracted_data = await gemini_service.extract_visit_data(result_transcription)
    except Exception as e:
        print(f"[Process] Extraction error: {e}")
        extracted_data = {}
    
    # Detect missing fields for follow-up
    missing_fields = []
    
    if not extracted_data.get("patient_name"):
        missing_fields.append("patient_name")
    
    vitals = extracted_data.get("vitals", {})
    if not vitals or (not vitals.get("blood_pressure") and not vitals.get("weight_kg") and not vitals.get("temperature_celsius")):
        missing_fields.append("vitals")
    
    if not extracted_data.get("visit_type"):
        missing_fields.append("visit_type")
    
    # Generate follow-up question in Hindi if data incomplete
    follow_up_question = None
    if missing_fields:
        field_questions = {
            "patient_name": "कृपया मरीज़ का नाम बताएं।",
            "vitals": "कृपया BP, वज़न या तापमान बताएं।",
            "visit_type": "यह कौन सी विज़िट है - routine checkup, follow up, या emergency?",
        }
        follow_up_question = field_questions.get(missing_fields[0])
    
    # Calculate confidence score
    total_fields = 10
    filled_fields = sum([
        bool(extracted_data.get("patient_name")),
        bool(extracted_data.get("visit_type")),
        bool(vitals.get("blood_pressure")) if vitals else False,
        bool(vitals.get("weight_kg")) if vitals else False,
        bool(vitals.get("temperature_celsius")) if vitals else False,
        bool(extracted_data.get("symptoms")),
        bool(extracted_data.get("services_provided")),
        bool(extracted_data.get("observations")),
        extracted_data.get("follow_up_required") is not None,
        extracted_data.get("referral_needed") is not None,
    ])
    
    confidence_score = round(filled_fields / total_fields, 2)
    
    return {
        "success": True,
        "transcription": result_transcription,
        "extractedData": extracted_data,
        "confidenceScore": confidence_score,
        "missingFields": missing_fields,
        "followUpQuestion": follow_up_question,
        "isComplete": len(missing_fields) == 0,
    }


# ============================================================================
# Chat Logging Endpoint
# ============================================================================

@router.post("/log", response_model=ChatLogResponse, status_code=status.HTTP_201_CREATED)
async def log_chat_interaction(
    data: ChatLogRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db),
):
    """
    Log a voice/chat interaction.
    Stores the interaction for history and analytics.
    """
    from app.apps.voice.models import ChatLog
    
    # Normalize language
    lang = data.language_used.lower().strip()
    if lang in ['hindi', 'hi-in']:
        data.language_used = 'hi'
    elif lang in ['english', 'en-us']:
        data.language_used = 'en'

    try:
        chat_log = ChatLog(
            user_id=current_user.id if current_user else None,
            beneficiary_id=data.beneficiary_id,
            user_message=data.user_message,
            ai_response=data.ai_response,
            language_used=data.language_used,
            is_emergency=data.is_emergency,
            intent=data.intent,
            category=data.category,
        )
        
        db.add(chat_log)
        await db.commit()
        await db.refresh(chat_log)
        
        return ChatLogResponse(
            id=str(chat_log.id),
            logged_at=chat_log.created_at.isoformat()
        )
        
    except Exception as e:
        print(f"[Log] Error: {e}")
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to log interaction")


# ============================================================================
# Chat History Endpoint
# ============================================================================

@router.get("/history")
async def get_chat_history(
    limit: int = 20,
    beneficiary_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Get chat history for the current user.
    ASHA workers can filter by beneficiary_id.
    """
    from app.apps.voice.models import ChatLog
    
    try:
        query = select(ChatLog).order_by(desc(ChatLog.created_at)).limit(limit)
        
        # Filter based on user role
        if current_user.role == "asha_worker":
            # ASHA workers see chats they logged or their beneficiaries' chats
            if beneficiary_id:
                query = query.where(ChatLog.beneficiary_id == beneficiary_id)
            else:
                query = query.where(ChatLog.user_id == current_user.id)
        else:
            # Beneficiaries only see their own chats
            query = query.where(ChatLog.beneficiary_id == str(current_user.id))
        
        result = await db.execute(query)
        logs = result.scalars().all()
        
        return [
            {
                "id": str(log.id),
                "user_message": log.user_message,
                "ai_response": log.ai_response,
                "language": log.language_used,
                "is_emergency": log.is_emergency,
                "intent": log.intent,
                "category": log.category,
                "created_at": log.created_at.isoformat(),
            }
            for log in logs
        ]
        
    except Exception as e:
        print(f"[History] Error: {e}")
        return []


# ============================================================================
# Emergency Count Endpoint
# ============================================================================

@router.get("/emergency-count")
async def get_emergency_count(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Get count of emergency interactions for ASHA worker's dashboard.
    """
    from app.apps.voice.models import ChatLog
    from sqlalchemy import func
    
    if current_user.role != "asha_worker":
        raise HTTPException(status_code=403, detail="Only ASHA workers can access this endpoint")
    
    try:
        query = select(func.count(ChatLog.id)).where(
            ChatLog.user_id == current_user.id,
            ChatLog.is_emergency == True
        )
        result = await db.execute(query)
        count = result.scalar() or 0
        
        return {"emergency_count": count}
        
    except Exception as e:
        print(f"[EmergencyCount] Error: {e}")
        return {"emergency_count": 0}
