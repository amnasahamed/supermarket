import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  Eye, 
  EyeOff, 
  ArrowRight,
  Mail,
  Lock,
  Store,
  User,
  Phone,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useAuthStore, useSupermarketsStore } from '@/store';

export default function SupermarketRegister() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    storeName: '',
    ownerName: '',
    email: '',
    phone: '',
    whatsapp: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { addSupermarket } = useSupermarketsStore();

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      // Create slug from store name
      const slug = formData.storeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      
      // Add supermarket to store
      const newSupermarket = {
        id: Date.now().toString(),
        name: formData.storeName,
        slug: slug,
        description: '',
        phone: formData.phone,
        whatsappNumber: formData.whatsapp,
        email: formData.email,
        isActive: true,
        createdAt: new Date().toISOString(),
        productsCount: 0,
        ordersCount: 0,
      };
      
      addSupermarket(newSupermarket);
      
      // Login the user
      login({
        id: Date.now().toString(),
        name: formData.ownerName,
        email: formData.email,
        role: 'supermarket',
        supermarketId: newSupermarket.id,
      });
      
      toast.success('Welcome to Grocto! Your store is ready.');
      navigate('/supermarket/dashboard');
      setIsLoading(false);
    }, 1500);
  };

  const nextStep = () => {
    if (step === 1) {
      if (!formData.storeName || !formData.ownerName) {
        toast.error('Please fill in all fields');
        return;
      }
    }
    if (step === 2) {
      if (!formData.email || !formData.phone || !formData.whatsapp) {
        toast.error('Please fill in all fields');
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="storeName" className="text-slate">
                Store Name
              </Label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="storeName"
                  placeholder="e.g., GreenLeaf Mart"
                  value={formData.storeName}
                  onChange={(e) => handleChange('storeName', e.target.value)}
                  className="pl-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ownerName" className="text-slate">
                Owner Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="ownerName"
                  placeholder="Your full name"
                  value={formData.ownerName}
                  onChange={(e) => handleChange('ownerName', e.target.value)}
                  className="pl-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
              </div>
            </div>

            <Button
              type="button"
              onClick={nextStep}
              className="w-full h-12 bg-sage hover:bg-sage-dark text-white rounded-xl font-medium"
            >
              Continue
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="pl-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-slate">
                Phone Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="pl-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp" className="text-slate">
                WhatsApp Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="whatsapp"
                  type="tel"
                  placeholder="For receiving orders"
                  value={formData.whatsapp}
                  onChange={(e) => handleChange('whatsapp', e.target.value)}
                  className="pl-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
              </div>
              <p className="text-xs text-grey">
                Customers will send orders to this WhatsApp number
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="flex-1 h-12 rounded-xl"
              >
                Back
              </Button>
              <Button
                type="button"
                onClick={nextStep}
                className="flex-1 h-12 bg-sage hover:bg-sage-dark text-white rounded-xl font-medium"
              >
                Continue
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="pl-10 pr-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-grey hover:text-slate"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-slate">
                Confirm Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey" />
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  className="pl-10 h-12 rounded-xl border-gray-200 focus:border-sage focus:ring-sage"
                />
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Checkbox
                id="terms"
                checked={formData.agreeTerms}
                onCheckedChange={(checked) => handleChange('agreeTerms', checked as boolean)}
                className="mt-1"
              />
              <Label htmlFor="terms" className="text-sm text-grey cursor-pointer">
                I agree to the{' '}
                <a href="#" className="text-sage hover:underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#" className="text-sage hover:underline">Privacy Policy</a>
              </Label>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="flex-1 h-12 rounded-xl"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12 bg-sage hover:bg-sage-dark text-white rounded-xl font-medium"
                disabled={isLoading || !formData.agreeTerms}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Create Account
                    <CheckCircle2 className="w-5 h-5" />
                  </span>
                )}
              </Button>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-sand flex items-center justify-center p-4">
      {/* Background Decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-sage/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-lavender/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sage to-mint flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-heading font-semibold text-slate">
              Grocto
            </span>
          </Link>
          <h1 className="text-2xl font-heading font-bold text-slate mb-2">
            Create Your Store
          </h1>
          <p className="text-grey">
            Start selling online in minutes
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                s === step
                  ? 'bg-sage text-white'
                  : s < step
                  ? 'bg-sage/20 text-sage'
                  : 'bg-gray-200 text-grey'
              }`}
            >
              {s < step ? <CheckCircle2 className="w-4 h-4" /> : s}
            </div>
          ))}
        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-3xl shadow-soft p-8">
          <form onSubmit={handleSubmit}>
            {renderStep()}
          </form>

          <div className="mt-6 text-center">
            <p className="text-grey text-sm">
              Already have an account?{' '}
              <Link to="/supermarket/login" className="text-sage hover:text-sage-dark font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-8 text-center">
          <Link to="/" className="text-sm text-grey hover:text-slate transition-colors">
            ← Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
