import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.core.database import engine, Base
from app.modules.auth.router import router as auth_router
from app.modules.users.router import router as users_router
from app.modules.skills.router import router as skills_router
from app.modules.swaps.router import router as swaps_router
from app.modules.ratings.router import router as ratings_router
from app.modules.matching.router import router as matching_router
from app.modules.admin.router import router as admin_router
from app.modules.auth.exceptions import AuthException
from app.common.responses import APIResponse

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)
logger = logging.getLogger("app.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI lifespan event handler.
    Automatically initializes SQLAlchemy tables on startup.
    """
    logger.info("Initializing database tables...")
    try:
        # Import models to ensure they are registered with Base metadata
        import app.models
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables initialized successfully.")
    except Exception as e:
        logger.error(f"[ERROR] Failed to initialize database tables: {str(e)}")
    
    yield
    logger.info("Shutting down application...")


# Initialize FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Skill Swap Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers under /api
api_router_prefix = "/api"
app.include_router(auth_router, prefix=api_router_prefix)
app.include_router(users_router, prefix=api_router_prefix)
app.include_router(skills_router, prefix=api_router_prefix)
app.include_router(swaps_router, prefix=api_router_prefix)
app.include_router(ratings_router, prefix=api_router_prefix)
app.include_router(matching_router, prefix=api_router_prefix)
app.include_router(admin_router, prefix=api_router_prefix)


@app.get("/")
def read_root():
    return {"message": "Welcome to the SkillSwap API"}


# ==============================================================================
# GLOBAL EXCEPTION HANDLERS
# ==============================================================================

@app.exception_handler(AuthException)
async def auth_exception_handler(request: Request, exc: AuthException):
    return APIResponse.error(
        message=exc.message,
        error_code=exc.error_code,
        status_code=exc.status_code,
        data=exc.data
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for error in exc.errors():
        field = " -> ".join([str(p) for p in error.get("loc", []) if p != "body"])
        message = error.get("msg")
        errors.append({"field": field, "message": message})
    
    first_error_msg = f"Validation failed: {errors[0]['message']} on field '{errors[0]['field']}'" if errors else "Validation failed."
    
    return APIResponse.error(
        message=first_error_msg,
        error_code="VALIDATION_ERROR",
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        data={"errors": errors}
    )


@app.exception_handler(SQLAlchemyError)
async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.error(f"[ERROR] Database exception occurred: {str(exc)}", exc_info=True)
    return APIResponse.error(
        message="A database error occurred. Please try again later.",
        error_code="DATABASE_ERROR",
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"[ERROR] Unhandled system exception: {str(exc)}", exc_info=True)
    return APIResponse.error(
        message="An unexpected system error occurred. Please contact support.",
        error_code="INTERNAL_SERVER_ERROR",
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
    )
