import { CommonLayout } from "@/components/CommonLayout/CommonLayout";
import { Login } from "@/components/Login/Login";
import { useLogin } from "@/services/UserServices";
import { Box } from "@mui/material";

export const LoginScreen = () => {
  const { mutate, error } = useLogin();
  return (
    <CommonLayout>
      <section style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width:"100%", justifyContent: "center", height: "100%"}}>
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
        <Login onSubmit={mutate} submitError={error} />
      </Box>
      </section>
    </CommonLayout>
  );
};
