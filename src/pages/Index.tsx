import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dumbbell, Zap, Users, Award, Play, MoreVertical, LayoutDashboard, User, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TrialModal } from "@/components/TrialModal";

const Index = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSignedIn(!!session);
      if (session) {
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id)
          .eq("role", "admin");
        setIsAdmin(!!roles && roles.length > 0);
      }
    };
    checkAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => checkAuth());
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await supabase.auth.signOut();
    navigate("/");
  };

  const menuItemClass = "flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors text-left";

  return (
    <div className="min-h-screen bg-background relative">
      {/* Floating three-dot menu */}
      <div ref={menuRef} className="fixed top-4 right-4 z-50">
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full shadow-lg"
          aria-label="Open menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-xl">
            <Button variant="ghost" className={menuItemClass} onClick={() => { setMenuOpen(false); navigate("/calculators"); }}>Fitness Calculators</Button>
            <Button variant="ghost" className={menuItemClass} onClick={() => { setMenuOpen(false); navigate("/classes"); }}>Class Schedule</Button>
            {signedIn ? (
              <>
                <button
                  className={menuItemClass}
                  onClick={() => { setMenuOpen(false); navigate("/dashboard"); }}
                >
                  <LayoutDashboard className="h-4 w-4 text-primary" />
                  Dashboard
                </button>
                <button
                  className={menuItemClass}
                  onClick={() => { setMenuOpen(false); navigate("/profile"); }}
                >
                  <User className="h-4 w-4 text-primary" />
                  Profile
                </button>
                {isAdmin && (
                  <button
                    className={menuItemClass}
                    onClick={() => { setMenuOpen(false); navigate("/admin"); }}
                  >
                    <ShieldCheck className="h-4 w-4 text-accent" />
                    Admin Panel
                  </button>
                )}
                <button
                  className={menuItemClass}
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4 text-destructive" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  className={menuItemClass}
                  onClick={() => { setMenuOpen(false); navigate("/auth"); }}
                >
                  <LogIn className="h-4 w-4 text-primary" />
                  Sign In / Sign Up
                </button>
                <button
                  className={menuItemClass}
                  onClick={() => { setMenuOpen(false); navigate("/plans"); }}
                >
                  <Award className="h-4 w-4 text-primary" />
                  View Plans
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/5" />
        <div className="container relative mx-auto px-4 py-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Welcome to FitLife Gym</span>
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-7xl">
              Transform Your Body,
              <br />
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Transform Your Life
              </span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              Join thousands of members achieving their fitness goals with our state-of-the-art facilities,
              expert trainers, and flexible membership plans.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link to="/auth">
                <Button size="lg" className="w-full sm:w-auto">
                  Get Started
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="secondary" 
                className="w-full sm:w-auto"
                onClick={() => document.getElementById('video-gallery')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Play className="mr-2 h-4 w-4" />
                Watch Tour
              </Button>
              <Link to="/plans">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  View Plans
                </Button>
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button variant="ghost" onClick={() => navigate("/calculators")}>BMI / TDEE / Macros</Button>
              <Button variant="ghost" onClick={() => navigate("/classes")}>Class Schedule</Button>
              <TrialModal />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Dumbbell className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Premium Equipment</h3>
              <p className="text-muted-foreground">
                State-of-the-art machines and free weights for every fitness level
              </p>
            </div>
            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
                <Users className="h-8 w-8 text-accent" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Expert Trainers</h3>
              <p className="text-muted-foreground">
                Certified professionals to guide you every step of the way
              </p>
            </div>
            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Flexible Plans</h3>
              <p className="text-muted-foreground">
                Choose from multiple membership options that fit your lifestyle
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Video Gallery Section */}
      <section id="video-gallery" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
              <Play className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Tour Our Facility</span>
            </div>
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold text-foreground">
              Experience Our Gym
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Take a virtual tour of our state-of-the-art facilities and see what makes us different
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto mb-8">
            <div className="relative aspect-video rounded-lg overflow-hidden shadow-lg group">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/IODxDxX7oi4"
                title="Gym Tour Video 1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="relative aspect-video rounded-lg overflow-hidden shadow-lg group">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/U9ENCvFf9yQ"
                title="Gym Tour Video 2"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="relative aspect-video rounded-lg overflow-hidden shadow-lg group">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/1919eTCoESo"
                title="Gym Tour Video 3"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="relative aspect-video rounded-lg overflow-hidden shadow-lg group">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/R5nfGS8ZFx4"
                title="Gym Tour Video 4"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link to="/plans">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                View Plans
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
