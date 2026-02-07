import React, { useState } from 'react';
import { User, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface RegistrationProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const Registration: React.FC<RegistrationProps> = ({ onSuccess, onCancel }) => {
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    // Generate random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);

    // Simulate sending OTP
    window.alert(`Votre code de validation est : ${otp}`);

    setStep('otp');
    setError('');
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput === generatedOtp) {
      // Save user to localStorage
      const user = { email, password }; // In a real app, hash password!
      localStorage.setItem('user', JSON.stringify(user));
      onSuccess();
    } else {
      setError('Code incorrect. Veuillez réessayer.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">
          {step === 'form' ? 'Créer un compte' : 'Validation du compte'}
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {step === 'form' ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="text-gray-400" size={20} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="votre@email.com"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="text-gray-400" size={20} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="w-1/2 bg-gray-200 text-gray-700 p-2 rounded-md font-bold hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="w-1/2 bg-blue-600 text-white p-2 rounded-md font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                Suivant <ArrowRight size={16} />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="text-sm text-gray-600 mb-4 text-center">
              Un code de validation a été envoyé (simulé) à <strong>{email}</strong>.
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code de validation</label>
              <input
                type="text"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                className="block w-full border border-gray-300 rounded-md shadow-sm p-2 text-center text-xl tracking-widest focus:ring-blue-500 focus:border-blue-500"
                placeholder="000000"
                maxLength={6}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 text-white p-2 rounded-md font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 mt-4"
            >
              <CheckCircle2 size={16} /> Valider
            </button>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full text-sm text-blue-600 hover:text-blue-800 mt-2 text-center underline"
            >
              Modifier mes informations
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Registration;
