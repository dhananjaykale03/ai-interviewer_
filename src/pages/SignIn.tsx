import AuthForm from "@/components/AuthForm";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import ParticleBackground from "@/components/ParticleBackground";

const SignIn = () => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/welcome" replace />;

  return (
    <div className="auth-layout relative">
      <ParticleBackground />
      <AuthForm type="sign-in" />
    </div>
  );
};

export default SignIn;
