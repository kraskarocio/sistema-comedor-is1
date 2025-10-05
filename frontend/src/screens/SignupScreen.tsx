import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useAppForm } from "@/config/use-app-form";
import { SignupRequestSchema } from "@/models/Login";
import { useSignup } from "@/services/UserServices";
import { Box, Checkbox, FormControlLabel, FormGroup, Typography } from "@mui/material";

export const SignupScreen = () => {
  const { mutate, error } = useSignup();

  const formData = useAppForm({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      role: "ROLE_USER",
    },
    validators: {
      onChange: SignupRequestSchema,
    },
    onSubmit: async ({ value }) => mutate(value),
  });

  return (
    <CommonLayout>
      <Box
        display="flex"
        flexDirection="column"
        gap={"1.5rem"}
        sx={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "30px",
          width: {
            xs: "100%",
            sm: "90%",
            md: "70%",
            lg: "50%",
            xl: "40%",
          }
        }}>
        <Typography
          style={{ color: "black" }}
          fontWeight="bold"
          variant="h3"
        >
          Sign Up
        </Typography>
        <Typography
          style={{ color: "grey" }}
          variant="h6"
        >
          Please, enter your details
        </Typography>
        <formData.AppForm>
          <formData.FormContainer extraError={error}>
            <Box display="flex" flexDirection="column" gap="1rem">
              <formData.AppField name="username" children={(field) => <field.TextField label="Username" />} />
              <formData.AppField name="email" children={(field) => <field.TextField label="Email" />} />
              <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
              <formData.AppField
                name="role"
                children={(field) => (
                  <>
                    <FormGroup>
                      <FormControlLabel
                        sx={{ color: "black" }}
                        control={
                          <Checkbox
                            sx={{
                              color: "#797979ff",
                              "&.Mui-checked": {
                                color: "#29c4b5",
                              },
                            }}
                            checked={field.state.value === "ROLE_ADMIN"}
                            onChange={() => field.handleChange(field.state.value === "ROLE_ADMIN" ? "ROLE_USER" : "ROLE_ADMIN")}
                          />
                        }
                        label="Admin" />
                    </FormGroup>
                  </>
                )}
              />
            </Box>
          </formData.FormContainer>
        </formData.AppForm>
      </Box>
    </CommonLayout>
  );
};
