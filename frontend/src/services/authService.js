import { supabase } from "./supabase";

// Registration
export const registerUser = async ({ fullName, email, password }) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    return data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Login
export const loginUser = async ({ email, password }) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

// Logout
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
};
