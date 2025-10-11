import { useAppForm } from "@/config/use-app-form";
import { LoginRequest, LoginRequestSchema } from "@/models/Login";
import { Box, Typography } from "@mui/material";
import { Link } from "wouter";

type Props = {
  onSubmit: (value: LoginRequest) => void;
  submitError: Error | null;
};

export function Login({ onSubmit, submitError }: Props) {
  const formData = useAppForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onChange: LoginRequestSchema,
    },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  return (
    <>
      <Typography
        style={{ color: "black" }}
        fontWeight="bold"
        variant="h3"
      >
        Welcome back!
      </Typography>
      <Typography
        style={{ color: "grey" }}
        variant="h6"
      >
        Sign in to continue
      </Typography>

      <formData.AppForm>
          <formData.FormContainer extraError={submitError}>
            <formData.AppField
              name="email"
              children={(field) => <field.TextField label="Email" testId="email-input" />}
            />
            <formData.AppField
              name="password"
              children={(field) => <field.PasswordField label="Password" />}
            />
          </formData.FormContainer>

          <Box display="flex" flexDirection="row" gap="4px">
            <Typography color="grey">Don't have an account?</Typography>
            <Typography color="#29c4b5">
              <Link
                style={{ color: "#29c4b5", textDecoration: "none", fontWeight: "bold" }}
                href="/signup"
              >
                Sign Up
              </Link>
            </Typography>
          </Box>
      </formData.AppForm>
    </>
  );
}
