from sqlalchemy.orm import Session
from sqlalchemy import select, or_
from fastapi import HTTPException, status
from app.models import SwapRequest, User, Rating, Conversation, Message
from app.modules.swaps.schemas import SwapRequestCreate, SwapRequestResponse, MeetingLinkUpdate

class SwapService:
    @staticmethod
    def create_swap_request(db: Session, sender_id: int, req: SwapRequestCreate) -> SwapRequest:
        if sender_id == req.receiver_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot send a swap request to yourself."
            )

        # Check receiver
        receiver = db.query(User).filter(User.id == req.receiver_id).first()
        if not receiver:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Recipient user not found."
            )
        if receiver.is_banned:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Recipient user is banned."
            )

        # Create request
        swap = SwapRequest(
            sender_id=sender_id,
            receiver_id=req.receiver_id,
            sender_offered_skill=req.sender_offered_skill.strip(),
            sender_wanted_skill=req.sender_wanted_skill.strip(),
            optional_message=req.optional_message.strip() if req.optional_message else None,
            status="pending"
        )
        db.add(swap)
        db.commit()
        db.refresh(swap)
        return swap

    @staticmethod
    def get_user_swaps(db: Session, user_id: int) -> list[SwapRequestResponse]:
        # Fetch swaps where user is sender or receiver
        swaps = db.query(SwapRequest).filter(
            or_(SwapRequest.sender_id == user_id, SwapRequest.receiver_id == user_id)
        ).order_by(SwapRequest.created_at.desc()).all()

        results = []
        for s in swaps:
            # Check if this user has already rated this swap
            has_rated = db.query(Rating).filter(
                Rating.swap_id == s.id,
                Rating.reviewer_id == user_id
            ).first() is not None

            results.append(SwapRequestResponse(
                id=s.id,
                sender_id=s.sender_id,
                sender_username=s.sender.username,
                receiver_id=s.receiver_id,
                receiver_username=s.receiver.username,
                sender_offered_skill=s.sender_offered_skill,
                sender_wanted_skill=s.sender_wanted_skill,
                optional_message=s.optional_message,
                status=s.status,
                meeting_link=s.meeting_link,
                session_concluded=s.session_concluded,
                session_concluded_at=s.session_concluded_at,
                created_at=s.created_at,
                updated_at=s.updated_at,
                has_rated=has_rated
            ))
        return results

    @staticmethod
    def update_swap_request_status(db: Session, user_id: int, swap_id: int, new_status: str) -> SwapRequest:
        swap = db.query(SwapRequest).filter(SwapRequest.id == swap_id).first()
        if not swap:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Swap request not found."
            )

        if swap.receiver_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to modify this swap request."
            )

        if swap.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot change status from '{swap.status}'."
            )

        swap.status = new_status
        db.commit()
        db.refresh(swap)
        return swap

    @staticmethod
    def delete_swap_request(db: Session, user_id: int, swap_id: int) -> None:
        swap = db.query(SwapRequest).filter(SwapRequest.id == swap_id).first()
        if not swap:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Swap request not found."
            )

        if swap.sender_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to delete this swap request."
            )

        if swap.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You can only delete pending swap requests."
            )

        swap.status = "deleted"
        db.commit()

    @staticmethod
    def set_meeting_link(db: Session, user_id: int, swap_id: int, meeting_link: str) -> SwapRequest:
        """
        Sets or updates the meeting_link for an accepted swap.
        Only sender or receiver of that specific swap may call this.
        """
        swap = db.query(SwapRequest).filter(SwapRequest.id == swap_id).first()
        if not swap:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Swap request not found."
            )

        # Only participants may manage the meeting link
        if swap.sender_id != user_id and swap.receiver_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage meeting links for your own swaps."
            )

        # Only accepted swaps get meeting links
        if swap.status != "accepted":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Meeting links can only be set on accepted swaps."
            )

        swap.meeting_link = meeting_link.strip()
        db.commit()
        db.refresh(swap)
        return swap

    @staticmethod
    def conclude_session(db: Session, user_id: int, swap_id: int) -> SwapRequest:
        import datetime
        swap = db.query(SwapRequest).filter(SwapRequest.id == swap_id).first()
        if not swap:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Swap request not found."
            )

        if swap.sender_id != user_id and swap.receiver_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to modify this swap request."
            )

        if swap.status != "accepted":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only accepted swaps can be concluded."
            )

        if not swap.session_concluded:
            swap.session_concluded = True
            swap.session_concluded_at = datetime.datetime.utcnow()
            db.commit()
            db.refresh(swap)
            
        return swap

    @staticmethod
    def get_conversation(db: Session, user_id: int, swap_id: int) -> Conversation:
        swap = db.query(SwapRequest).filter(SwapRequest.id == swap_id).first()
        if not swap:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Swap request not found.")
        
        if swap.status != "accepted":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Chat is only available for accepted swaps.")
            
        if swap.sender_id != user_id and swap.receiver_id != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have permission to view this chat.")

        conversation = db.query(Conversation).filter(Conversation.swap_id == swap_id).first()
        if not conversation:
            conversation = Conversation(swap_id=swap_id)
            db.add(conversation)
            db.commit()
            db.refresh(conversation)

        return conversation

    @staticmethod
    def send_message(db: Session, user_id: int, swap_id: int, content: str) -> Message:
        content = content.strip()
        if not content:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Message cannot be empty.")
            
        conversation = SwapService.get_conversation(db, user_id, swap_id)
        
        msg = Message(
            conversation_id=conversation.id,
            sender_id=user_id,
            content=content
        )
        db.add(msg)
        db.commit()
        db.refresh(msg)
        return msg
