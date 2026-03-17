import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import FormField from "./FormField";
import { FormType } from "@/types";
import logoImg from "@/assets/logo.png";
import { motion } from "framer-motion";
import { useState } from "react";
import { Loader2 } from "lucide-react";

const authFormSchema = (type: FormType) => {
  return z.object({
    name: type === "sign-up" ? z.string().min(3) : z.string().optional(),
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });
};

const AuthForm = ({ type }: { type: FormType }) => {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const formSchema = authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setSubmitting(true);
    try {
      if (type === "sign-up") {
        await signUp(data.name!, data.email, data.password);
        toast.success("Account created successfully!");
      } else {
        await signIn(data.email, data.password);
        toast.success("Signed in successfully!");
      }
      navigate("/");
    } catch (error: any) {
      toast.error(error?.message || `Authentication failed`);
    } finally {
      setSubmitting(false);
    }
  };

  const isSignIn = type === "sign-in";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card neon-gradient-border w-full max-w-md lg:max-w-lg"
    >
      <div className="flex flex-col gap-6 py-12 px-8 md:px-10">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl neon-gradient-bg flex items-center justify-center glow-purple">
            <img src={logoImg} alt="Laksh AI" className="w-10 h-10 rounded-full object-cover" />
          </div>
          <h2 className="text-2xl font-bold neon-gradient-text font-display">Laksh AI</h2>
        </div>

        <div className="text-center">
          <h3 className="text-xl font-semibold">{isSignIn ? "Welcome back" : "Create your account"}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {isSignIn ? "Sign in to continue your interview prep" : "Start your AI-powered interview journey"}
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-5 mt-2">
            {!isSignIn && (
              <FormField control={form.control} name="name" label="Name" placeholder="Your Name" type="text" />
            )}
            <FormField control={form.control} name="email" label="Email" placeholder="Your email address" type="email" />
            <FormField control={form.control} name="password" label="Password" placeholder="Enter your password" type="password" />

            <Button className="btn-primary w-full !min-h-12 !rounded-xl" type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
              {isSignIn ? "Sign In" : "Create Account"}
            </Button>
          </form>
        </Form>

        <p className="text-center text-sm">
          <span className="text-muted-foreground">{isSignIn ? "No account yet?" : "Already have an account?"}</span>
          <Link to={!isSignIn ? "/sign-in" : "/sign-up"} className="font-semibold text-primary ml-1 hover:underline">
            {!isSignIn ? "Sign In" : "Sign Up"}
          </Link>
        </p>
      </div>
    </motion.div>
  );
};

export default AuthForm;
