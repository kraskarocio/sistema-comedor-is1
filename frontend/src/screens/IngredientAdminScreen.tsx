import { Container, Grid } from "@mui/material";

import { CommonLayout } from "@/components/CommonLayout/CommonLayout.tsx";
import { TopBar } from "@/components/TopBar/TopBar.tsx";
import { IngredientTable } from "@/components/IngredientTable/IngredientTable"

export function IngredientAdminScreen() {
  return (
    <CommonLayout>
      <Grid gap={"6rem"} flexDirection={"column"} display={"flex"}>
        <TopBar>
          <Container>
            <IngredientTable />
          </Container>
        </TopBar>
      </Grid>
    </CommonLayout>
  )
}