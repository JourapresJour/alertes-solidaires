import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { AlertCircle, MapPin, CheckCircle2, User, Clock, Heart, LogOut } from 'lucide-react';
import L from 'leaflet';
import Registration from './components/Registration';

// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Alert {
  id: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  status: 'pending' | 'resolved';
  createdAt: string;
  author: string;
}

interface User {
  email: string;
  password?: string;
}

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'register'>('home');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      title: 'Besoin d\'aide pour les courses',
      description: 'Personne âgée ayant besoin d\'aide pour porter ses sacs au 3ème étage.',
      lat: 48.8566,
      lng: 2.3522,
      status: 'pending',
      createdAt: new Date().toISOString(),
      author: 'Mme Martin'
    }
  ]);

  const [newAlert, setNewAlert] = useState({ title: '', description: '' });
  const [selectedPos, setSelectedPos] = useState<[number, number] | null>(null);

  const MapEvents = () => {
    useMapEvents({
      click(e) {
        setSelectedPos([e.latlng.lat, e.latlng.lng]);
      },
    });
    return null;
  };

  const addAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPos || !newAlert.title) return;

    const alert: Alert = {
      id: Math.random().toString(36).substr(2, 9),
      ...newAlert,
      lat: selectedPos[0],
      lng: selectedPos[1],
      status: 'pending',
      createdAt: new Date().toISOString(),
      author: user ? user.email : 'Utilisateur'
    };

    setAlerts([alert, ...alerts]);
    setNewAlert({ title: '', description: '' });
    setSelectedPos(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setView('home');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <header className="bg-blue-600 text-white p-4 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-2 text-xl font-bold cursor-pointer" onClick={() => setView('home')}>
          <Heart className="fill-white" />
          <span>Alertes Solidaires</span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="font-semibold flex items-center gap-2">
                <User size={18} /> {user.email}
              </span>
              <button
                onClick={handleLogout}
                className="bg-white/20 text-white px-3 py-1 rounded-full text-sm hover:bg-white/30 transition-colors flex items-center gap-1"
              >
                <LogOut size={14} /> Déconnexion
              </button>
            </div>
          ) : (
            <button
              onClick={() => setView('register')}
              className="bg-white text-blue-600 px-4 py-2 rounded-full font-semibold hover:bg-blue-50 transition-colors"
            >
              S'inscrire
            </button>
          )}
        </div>
      </header>

      {view === 'register' ? (
        <Registration
          onSuccess={() => {
            const savedUser = localStorage.getItem('user');
            if (savedUser) setUser(JSON.parse(savedUser));
            setView('home');
          }}
          onCancel={() => setView('home')}
        />
      ) : (
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-0 overflow-hidden h-[calc(100vh-64px)]">
          {/* Sidebar */}
          <div className="bg-white border-r border-gray-200 overflow-y-auto p-4 order-2 lg:order-1">
            <div className="mb-8">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <AlertCircle className="text-blue-500" />
                Signaler un nouveau besoin
              </h2>
              {user ? (
                <form onSubmit={addAlert} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Titre du besoin</label>
                    <input
                      type="text"
                      value={newAlert.title}
                      onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                      placeholder="Ex: Aide courses, Bricolage..."
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={newAlert.description}
                      onChange={(e) => setNewAlert({ ...newAlert, description: e.target.value })}
                      placeholder="Détails du besoin..."
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      rows={3}
                    />
                  </div>
                  <div className="bg-blue-50 p-3 rounded-md border border-blue-100 flex items-center gap-2 text-sm text-blue-700">
                    <MapPin size={16} />
                    {selectedPos ? 'Position sélectionnée !' : 'Cliquez sur la carte pour définir le lieu'}
                  </div>
                  <button
                    type="submit"
                    disabled={!selectedPos}
                    className="w-full bg-blue-600 text-white p-2 rounded-md font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Publier l'alerte
                  </button>
                </form>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-200">
                  <p className="text-gray-600 mb-2">Connectez-vous pour signaler un besoin.</p>
                  <button
                    onClick={() => setView('register')}
                    className="text-blue-600 font-bold hover:underline"
                  >
                    Créer un compte
                  </button>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold mb-4">Dernières alertes à proximité</h2>
              <div className="space-y-4">
                {alerts.map((a) => (
                  <div key={a.id} className="border border-gray-100 p-3 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-blue-800">{a.title}</h3>
                      {a.status === 'pending' ? (
                        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">En attente</span>
                      ) : (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Résolu</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{a.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <User size={12} /> {a.author}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} /> {new Date(a.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-2 order-1 lg:order-2 h-full min-h-[400px]">
            <MapContainer center={[48.8566, 2.3522]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapEvents />
              {selectedPos && <Marker position={selectedPos} />}
              {alerts.map((a) => (
                <Marker key={a.id} position={[a.lat, a.lng]}>
                  <Popup>
                    <div className="p-1">
                      <h4 className="font-bold border-b mb-1">{a.title}</h4>
                      <p className="text-xs mb-2">{a.description}</p>
                      <button
                        className="bg-green-500 text-white px-2 py-1 rounded text-xs w-full flex items-center justify-center gap-1"
                        onClick={() => {
                          setAlerts(alerts.map(item => item.id === a.id ? {...item, status: 'resolved'} : item));
                        }}
                      >
                        <CheckCircle2 size={12} /> Je m'en occupe !
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </main>
      )}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
