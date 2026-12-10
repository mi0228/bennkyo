import { AuthCard } from "../AuthCard";
import { RegisterForm } from "./RegisterForm";

export default function RegisterPage() {
  return (
    <AuthCard title="アカウント登録">
      <RegisterForm />
    </AuthCard>
  );
}
