from typing import Any, Optional
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

class APIException(Exception):
    def __init__(
        self,
        status_code: int,
        message: str,
        error_code: str,
        data: Optional[Any] = None
    ):
        self.status_code = status_code
        self.message = message
        self.error_code = error_code
        self.data = data

def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(APIException)
    async def api_exception_handler(request: Request, exc: APIException):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "data": exc.data,
                "message": exc.message,
                "error": {
                    "code": exc.error_code,
                    "message": exc.message
                }
            }
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "data": None,
                "message": exc.detail,
                "error": {
                    "code": f"HTTP_{exc.status_code}",
                    "message": exc.detail
                }
            }
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        details = exc.errors()
        message = "Validation error"
        if details:
            # Construct a human-readable message from the first error
            first_err = details[0]
            loc = " -> ".join(str(x) for x in first_err.get("loc", []))
            msg = first_err.get("msg", "")
            message = f"Validation failed at '{loc}': {msg}"

        return JSONResponse(
            status_code=422,
            content={
                "success": False,
                "data": None,
                "message": message,
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": message,
                    "details": details
                }
            }
        )

    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        # In production, we might want to hide the exact exception details, but log it
        import logging
        logger = logging.getLogger("app")
        logger.exception("Unhandled server error")
        
        message = str(exc)
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "data": None,
                "message": "Internal Server Error",
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": message
                }
            }
        )
