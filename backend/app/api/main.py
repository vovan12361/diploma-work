from fastapi import APIRouter

from app.api.routes import (
    admin,
    applications,
    chat,
    invites,
    items,
    login,
    milestones,
    notifications,
    organizations,
    private,
    projects,
    search,
    tasks,
    teams,
    users,
    utils,
)
from app.core.config import settings

api_router = APIRouter()
api_router.include_router(login.router)
api_router.include_router(users.router)
api_router.include_router(utils.router)
api_router.include_router(items.router)
api_router.include_router(projects.router)
api_router.include_router(teams.router)
api_router.include_router(applications.router)
api_router.include_router(tasks.router)
api_router.include_router(milestones.router)
api_router.include_router(organizations.router)
api_router.include_router(notifications.router)
api_router.include_router(search.router)
api_router.include_router(admin.router)
api_router.include_router(chat.router)
api_router.include_router(invites.router)


if settings.ENVIRONMENT == "local":
    api_router.include_router(private.router)
