import { useAppForm } from '@/config/use-app-form';
import { LoginRequestSchema } from '@/models/Login';
import { useLogin } from '@/services/UserServices';

export function LoginForm() {
  const { mutate: onSubmit, error, isPending } = useLogin();
  const formData = useAppForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: LoginRequestSchema,
    },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  return (
    <formData.AppForm>
      <formData.FormContainer extraError={error} isLoading={isPending} submitLabel="Log In">
        <formData.AppField name="email" children={(field) => <field.TextField label="Email" testId="email-input" />} />
        <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
      </formData.FormContainer>
    </formData.AppForm>
  );
}
