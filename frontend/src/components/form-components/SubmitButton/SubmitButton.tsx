import { useFormContext } from "@/config/form-context";

import { Button } from "@mui/material";

export const SubmitButton = () => {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting]}
      children={([canSubmit, isSubmitting]) => (
        <Button type="submit" disabled={!canSubmit} sx={{ color:"white", fontWeight: "bold", backgroundColor: "#29c4b5", borderRadius: "10px", padding: "10px 0"}}>
          {isSubmitting ? "..." : "Submit"}
        </Button>
      )}
    />
  );
};
