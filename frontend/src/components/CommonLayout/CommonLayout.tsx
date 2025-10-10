import React from "react";
import { Link } from "wouter";
import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import { useToken } from "@/services/TokenContext";
import styles from "./CommonLayout.module.css";
import { Box, Container } from '@mui/material';

export const CommonLayout = ({ children }: React.PropsWithChildren) => {
  const [tokenState] = useToken();

  return (
    <Container
      sx={{
        backgroundColor: "#ebebebff",
        minHeight: "100vh",
        padding: 2,
        display: "flex",
      }}
    >
      <ul className={styles.topBar}>{tokenState.state !== "LOGGED_OUT" && <LoggedInLinks />}</ul>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          flexGrow: 1,
        }}
      >
        <ErrorBoundary>{children}</ErrorBoundary>
      </Box>
    </Container>
  );
};

const LoggedInLinks = () => {
  const [, setTokenState] = useToken();

  const logOut = () => {
    setTokenState({ state: "LOGGED_OUT" });
  };

  return (
    <>
      <li>
        <Link href="/under-construction">Main Page</Link>
      </li>
      <li>Products</li>
      <li>
        <Link href="/brands">Brands</Link>
      </li>
      <li>
        <button onClick={logOut}>Log out</button>
      </li>
    </>
  );
};
