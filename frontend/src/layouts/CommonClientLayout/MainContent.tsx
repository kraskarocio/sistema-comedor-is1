import { styled } from "@mui/material/styles";

export const SIDEBAR_DEFAULT_WIDTH = 280;

export const Main = styled("main", {
  shouldForwardProp: (prop) => prop !== "open" && prop !== "drawerWidth" && prop !== "anchor",
})<{
  open: boolean;
  drawerWidth: number;
  anchor: "left" | "right";
}>(({ theme, open, drawerWidth, anchor }) => ({
  flex: 1,
  width: "100%",
  boxSizing: "border-box",
  padding: theme.spacing(2),
  transition: theme.transitions.create(["margin-left", "margin-right"], {
    duration: theme.transitions.duration.shorter,
    easing: theme.transitions.easing.easeOut,
  }),
  marginLeft: anchor === "left" && open ? drawerWidth : 0,
  marginRight: anchor === "right" && open ? drawerWidth : 0,
}));
