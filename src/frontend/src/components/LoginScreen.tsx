import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Gem, Sparkles, Shield, Zap } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error('Failed to login. Please try again.');
    }
  };

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen bg-black">
      <div className="container flex min-h-screen flex-col items-center justify-center py-12">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 shadow-lg shadow-amber-500/20">
              <Gem className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground">Jewellery Manager</h1>
          <p className="text-lg text-muted-foreground">Professional Order Management System</p>
        </div>

        <Card className="w-full max-w-md border-amber-900/50 bg-black shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>Sign in to manage your jewellery orders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Button
              onClick={handleLogin}
              disabled={isLoggingIn}
              size="lg"
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 shadow-lg shadow-amber-500/20"
            >
              {isLoggingIn ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-5 w-5" />
                  Sign in with Internet Identity
                </>
              )}
            </Button>

            <div className="space-y-3 pt-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-900/30 border border-amber-800/50">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Secure Authentication</h3>
                  <p className="text-sm text-muted-foreground">
                    Your data is protected with blockchain-based identity
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-900/30 border border-amber-800/50">
                  <Zap className="h-4 w-4 text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Fast & Efficient</h3>
                  <p className="text-sm text-muted-foreground">
                    Streamlined workflow for managing orders quickly
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Powered by Internet Computer blockchain technology
        </p>
      </div>
    </div>
  );
}
