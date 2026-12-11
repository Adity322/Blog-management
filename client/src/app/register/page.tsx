import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Register · Blog Management" };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}