from typing import List, Optional, Any
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.log import AuditLog

class CRUDAuditLog(CRUDBase[AuditLog, Any, Any]):
    def create_log(
        self,
        db: Session,
        *,
        user_id: Optional[int],
        action: str,
        ip_address: Optional[str] = None,
        details: Optional[dict] = None
    ) -> AuditLog:
        db_obj = AuditLog(
            user_id=user_id,
            action=action,
            ip_address=ip_address,
            details=details
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_multi_logs(
        self, db: Session, *, skip: int = 0, limit: int = 100
    ) -> List[AuditLog]:
        return db.query(AuditLog).order_by(AuditLog.timestamp.desc()).offset(skip).limit(limit).all()

crud_audit_log = CRUDAuditLog(AuditLog)
