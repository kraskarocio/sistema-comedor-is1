import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { useAppForm } from "@/config/use-app-form";
import { SignupRequestSchema } from "@/models/Login";
import { useSignup } from "@/services/UserServices";
import { 
  Box, 
  Typography,
  Avatar,
  IconButton,
  TextField,
  MenuItem   
} from "@mui/material";
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { PhotoCamera } from "@mui/icons-material";
import { useState } from "react";
import InputAdornment from '@mui/material/InputAdornment';


export const SignupScreen = () => {
  const { mutate, error } = useSignup();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

const [showPassword, setShowPassword] = useState(false);
const formData = useAppForm({
  defaultValues: {
    username: "",
    nombre: "",
    apellido: "",
    email: "",
    password: "",
    edad: "",
    genero: "",
    domicilio: "",
    role: "ROLE_USER",
  },
  validators: {
    onChange: SignupRequestSchema,
  },
  onSubmit: async ({ value }) => {
    const parsedValue = SignupRequestSchema.parse(value);
    mutate(parsedValue);
  },
});

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  return (
    <CommonLayout>
      <section style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width:"100%", justifyContent: "center", backgroundColor:"#ebebebff" }}>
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
              
              <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                <Avatar
                  src={photoPreview || undefined}
                  sx={{ width: 100, height: 100 }}
									data-testid="photo-preview" // <- agregar
                />
                <input
                  accept="image/jpeg,image/png,image/jpg"
                  style={{ display: 'none' }}
                  id="photo-upload"
                  type="file"
                  onChange={handlePhotoUpload}
									data-testid="photo-input"
                />
                <label htmlFor="photo-upload">
                  <IconButton 
                    color="primary" 
                    component="span"
                    sx={{ color: "#29c4b5" }}
                  >
                    <PhotoCamera />
                  </IconButton>
                </label>
                <Typography variant="caption" color="textSecondary">
                  Upload photo (optional)
                </Typography>
              </Box>

              <formData.AppField 
                name="nombre" 
                children={(field) => <field.TextField label="Name" testId="name-input" />} 
              />
              <formData.AppField 
                name="apellido" 
                children={(field) => <field.TextField label="Surname" testId="surname-input"/>} 
              />

              <formData.AppField 
                name="username" 
                children={(field) => <field.TextField label="Username" testId="username-input"/>} 
              />

              <formData.AppField 
                name="email" 
                children={(field) => <field.TextField label="Email" testId="email-input" />} 
              />

              <formData.AppField 
                name="edad"
                children={(field) => (
                <TextField
                  label="Age"
                  type="number"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  error={field.state.meta.errors.length > 0}
                  helperText={field.state.meta.errors?.[0]?.message ?? ""}
                  slotProps={{
                    input: {
                      inputProps: {
                        min: 1,
                        max: 120,
                      },
                    },
                  }}
                  fullWidth
									data-testid="age-input"
                />
                )}
              />
              <formData.AppField 
                name="genero" 
                children={(field) => (
                <TextField
                  label="Gender"
                  select
                    value={field.state.value || ""}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    error={field.state.meta.errors?.length > 0}
                    helperText={field.state.meta.errors?.[0]?.message ?? ""}
                    fullWidth
										data-testid="gender-input"
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="masculino">Male</MenuItem>
                    <MenuItem value="femenino">Female</MenuItem>
                    <MenuItem value="otro">Other</MenuItem>
                    <MenuItem value="prefiero_no_decir">I prefer not to say</MenuItem>
                  </TextField>
                )}
              />
              <formData.AppField 
                name="domicilio" 
                children={(field) => <field.TextField label="Address" testId="address-input"/>} 
              />

              <formData.AppField 
                name="password" 
                children={(field) => (
                  <TextField 
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    error={field.state.meta.errors.length > 0}
                    helperText={field.state.meta.errors?.[0]?.message ?? ""}
                    fullWidth
										inputProps={{ "data-testid": "password-input" }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
														aria-label="toggle password"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )} 
              />
            </Box>
          </formData.FormContainer>
        </formData.AppForm>
      </Box>
      </section>
    </CommonLayout>
  );
};
