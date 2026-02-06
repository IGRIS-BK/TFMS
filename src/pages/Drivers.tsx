import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { Search, Plus, User, MapPin, Phone, FileText } from "lucide-react";

// UI Components
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";

// Types
type Rider = {
  id: number;
  full_name: string;
  license_no: string;
  address: string;
  contact_no: string;
  created_at?: string;
};

export default function Drivers() {
  const navigate = useNavigate();

  const [drivers, setDrivers] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadDrivers();
  }, []);

  async function loadDrivers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setDrivers(data);
    setLoading(false);
  }

  const filteredDrivers = drivers.filter(
    (driver) =>
      driver.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.license_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 shadow-md flex flex-col p-6 hidden md:flex">
        <h2 className="text-2xl font-bold mb-8 text-gray-900 dark:text-white">Admin Panel</h2>
        <nav className="flex flex-col gap-2">
          <Button variant="ghost" className="justify-start" onClick={() => navigate("/")}>
            Dashboard
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => navigate("/drivers")}>
            Drivers
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => navigate("/franchise")}>
            Franchise Record
          </Button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Drivers Directory</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage all registered tricycle drivers.</p>
          </div>

          <Button onClick={() => navigate("/add-driver")} className="shadow-lg">
            <Plus className="mr-2 h-4 w-4" /> Add New Driver
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-lg">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <Input
            className="pl-10 h-11 bg-white shadow-sm border-gray-200"
            placeholder="Search by name or license number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Drivers Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading drivers...</div>
        ) : filteredDrivers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed">
            <p className="text-gray-500">No drivers found matching "{searchTerm}"</p>
            <Button variant="link" onClick={() => setSearchTerm("")}>
              Clear Search
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDrivers.map((driver) => (
              <Card
                key={driver.id}
                className="group hover:shadow-xl transition-all duration-300 border-t-4 border-t-transparent hover:border-t-blue-600"
              >
                <CardHeader className="pb-2 flex flex-row items-start gap-4">
                  <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="text-base font-bold leading-tight">{driver.full_name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-xs bg-gray-100 w-fit px-2 py-0.5 rounded text-gray-600">
                      <FileText className="h-3 w-3" /> {driver.license_no}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-2">
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{driver.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>{driver.contact_no}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
