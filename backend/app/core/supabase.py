from supabase import create_client, Client
from app.core.config import settings


# Create a Supabase client scoped to the authenticated user
def get_user_supabase(token: str):
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    client.postgrest.auth(token)

    return client


supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
