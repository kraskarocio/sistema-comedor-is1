import { useFieldContext } from "@/config/form-context";
import TextFieldMUI from '@mui/material/TextField';

export const TextField = ({ label, testId }: { label: string; testId?: string }) => {
  return <FieldWithType type="text" label={label} testId={testId} />;
};

export const PasswordField = ({ label }: { label: string }) => {
  return <FieldWithType type="password" label={label} testId="password-input"/>;
};

const FieldWithType = ({ label, type, testId }: { label: string; type: string; testId?: string }) => {
  const field = useFieldContext<string>();
  const errorMessage = field.state.meta.errors[0]?.message || "";

  return (
    <>
      <TextFieldMUI
        type={type}
        id="outlined-required"
        label={label}
        data-testid="acagap"
        fullWidth
        onBlur={field.handleBlur}
        value={field.state.value ?? ""}
        onChange={(e) => field.handleChange(e.target.value)}
        error={!!errorMessage}
        helperText={errorMessage || " "}
        slotProps={{
          formHelperText: { sx: { minHeight: "1rem" } }
        }}
				inputProps={{ "data-testid": testId }}
      />

      {/*
      <div className={styles.dataContainer}>
        <input
          id={id}
          name={field.name}
          value={field.state.value}
          className={styles.input}
          type={type}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
        />
        <ErrorContainer errors={field.state.meta.errors} />
      </div> */}
    </>
  );
};
