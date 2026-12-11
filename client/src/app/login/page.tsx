import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Log in · Blog Management" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}