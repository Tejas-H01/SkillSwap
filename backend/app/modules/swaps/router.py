from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models import User
from app.common.responses import APIResponse
from app.modules.swaps.schemas import SwapRequestCreate, SwapRequestUpdate, SwapRequestResponse, MeetingLinkUpdate, ConversationResponse, MessageCreate, MessageResponse
from app.modules.swaps.services import SwapService

router = APIRouter(prefix="/swaps", tags=["Swaps"])

@router.get("/", response_model=List[SwapRequestResponse])
def get_my_swaps(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    swaps = SwapService.get_user_swaps(db, current_user.id)
    return swaps


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_swap(
    req: SwapRequestCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    swap = SwapService.create_swap_request(db, current_user.id, req)
    return APIResponse.success(
        message="Swap request sent successfully.",
        data={"swap_id": swap.id},
        status_code=status.HTTP_201_CREATED
    )


@router.patch("/{id}")
def update_swap_status(
    id: int,
    req: SwapRequestUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    SwapService.update_swap_request_status(db, current_user.id, id, req.status)
    return APIResponse.success(
        message=f"Swap request successfully {req.status}."
    )


@router.patch("/{id}/meeting-link")
def set_meeting_link(
    id: int,
    req: MeetingLinkUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    swap = SwapService.set_meeting_link(db, current_user.id, id, req.meeting_link)
    return APIResponse.success(
        message="Meeting link saved.",
        data={"meeting_link": swap.meeting_link}
    )


@router.delete("/{id}")
def cancel_swap(
    id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    SwapService.delete_swap_request(db, current_user.id, id)
    return APIResponse.success(
        message="Swap request deleted successfully."
    )


@router.patch("/{id}/conclude")
def conclude_swap_session(
    id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    SwapService.conclude_session(db, current_user.id, id)
    return APIResponse.success(
        message="Session concluded successfully."
    )


@router.get("/{id}/conversation", response_model=ConversationResponse)
def get_swap_conversation(
    id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    conversation = SwapService.get_conversation(db, current_user.id, id)
    return conversation


@router.post("/{id}/messages", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def send_chat_message(
    id: int,
    req: MessageCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    msg = SwapService.send_message(db, current_user.id, id, req.content)
    return msg
