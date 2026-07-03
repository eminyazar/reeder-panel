"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getItems, getMe, deleteItem, createItem, updateItem, getClasses, getWarehouses } from "@/lib/api"; // Yeni fonksiyonlar eklendi
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function PanelPage() {
  const router = useRouter();

  const [items, setItems] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [classes, setClasses] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  const [classFilter, setClassFilter] = useState("");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    item_code: "",
    display_name: "",
    status: "Good",
    available_qty: 0,
    on_hand_qty: 0,
    class_id: 19,
    warehouse_id: 5
  });

  const fetchVeriler = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/");
      return;
    }

    try {
      setLoading(true);
      const userData = await getMe(token);
      setUserRole(userData.role);

      const [classData, warehouseData] = await Promise.all([
        getClasses(token),
        getWarehouses(token)
      ]);
      setClasses(classData);
      setWarehouses(warehouseData);

      if (classData.length > 0 && warehouses.length === 0) {
        setNewItem(prev => ({
          ...prev,
          class_id: classData[0].id,
          warehouse_id: warehouseData[0].id
        }));
      }

      const params = { page, size: 50 };
      if (status) params.status = status;
      if (search) params.search = search;
      if (classFilter) params.class_id = Number(classFilter);

      const data = await getItems(token, params);

      setItems(data.items);
      setTotalPages(data.pages);
    } catch (err) {
      setError("Veriler yüklenirken bir sorun oluştu.");
      localStorage.removeItem("token");
      router.push("/");
    } finally {
      setLoading(false);
    }
  }, [page, status, search, classFilter, router]);

  useEffect(() => {
    fetchVeriler();
  }, [fetchVeriler]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      await createItem(token, newItem);
      alert("Ürün başarıyla eklendi!");
      setIsAddModalOpen(false);
      fetchVeriler();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleQuantityUpdate = async (id, currentQty) => {
    const token = localStorage.getItem("token");
    const newQty = window.prompt("Yeni adet bilgisini giriniz:", currentQty);
    
    if (newQty !== null && newQty !== "") {
      try {
        await updateItem(token, id, { available_qty: Number(newQty) });
        alert("Adet başarıyla güncellendi!");
        fetchVeriler();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    if (window.confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
      try {
        await deleteItem(token, id);
        alert("Ürün başarıyla silindi!");
        fetchVeriler();
      } catch (err) {
        alert("Silme işlemi başarısız. (Muhtemelen admin yetkiniz yok)");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  const getChartData = () => {
    const counts = {};
    items.forEach(item => {
      counts[item.status] = (counts[item.status] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({
      name: key,
      value: counts[key]
    }));
  };

  const chartData = getChartData();
  
  const COLORS = {
    'Good': '#22c55e',
    'NG': '#ef4444',
    'RMA NG': '#f97316',
    'Satış Depo': '#3b82f6',
    'Teşhir Depo': '#a855f7',
    'Açık Kutu Depo': '#eab308',
    'Yarımamul': '#64748b'
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      
      <header className="bg-white shadow-sm px-8 py-4 mb-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="text-xl font-bold text-blue-600 tracking-wider">
            REEDER <span className="text-gray-500 font-medium text-sm ml-2">Panel</span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Rol: <span className="font-semibold text-gray-800 uppercase">{userRole}</span>
            </span>
            <button 
              onClick={handleLogout}
              className="text-sm px-4 py-2 text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition-colors"
            >
              Çıkış Yap
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col lg:flex-row gap-6">
        
        {/* SOL SÜTUN: PASTA GRAFİĞİ */}
        <div className="w-full lg:w-1/4 bg-white p-6 rounded-lg shadow h-fit">
          <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Durum Dağılımı</h2>
          
          <div className="h-64">
            {items.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#cbd5e1'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} Adet`, 'Miktar']} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-gray-500 text-sm mt-20">Veri bulunamadı.</p>
            )}
          </div>
          <p className="text-[10px] text-gray-400 mt-6 text-center leading-tight">
            Not: Bu grafik, sayfalama yapısı nedeniyle yalnızca ekranda listelenen <strong>{items.length}</strong> ürünün dağılımını gösterir.
          </p>
        </div>

        <div className="w-full lg:w-3/4 bg-white p-6 rounded-lg shadow">
          
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Stok Yönetimi</h1>
            <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-green-500 text-white rounded shadow hover:bg-green-600 transition-colors flex items-center gap-2 text-sm md:text-base">
              <span className="font-bold">+</span> Yeni Ürün Ekle
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1); }} className="flex flex-1">
              <input type="text" placeholder="Ürün kodu veya isimle ara..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 text-sm">Ara</button>
            </form>

            <select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setPage(1); }} className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm">
              <option value="">Tüm Türler</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>{cls.name}</option>
              ))}
            </select>

            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm">
              <option value="">Tüm Durumlar</option>
              <option value="Good">Good</option>
              <option value="NG">NG</option>
              <option value="RMA NG">RMA NG</option>
              <option value="Satış Depo">Satış Depo</option>
              <option value="Teşhir Depo">Teşhir Depo</option>
              <option value="Açık Kutu Depo">Açık Kutu Depo</option>
              <option value="YARIMAMUL">Yarımamul</option>
            </select>
          </div>

        {loading ? (
          <p className="text-center text-blue-500 py-10">Veriler yükleniyor...</p>
        ) : error ? (
          <p className="text-center text-red-500 py-10">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-center text-gray-500 py-10">Sonuç bulunamadı.</p>
        ) : (
          <>
            <div className="overflow-x-auto mb-4 border rounded-md">
              <table className="min-w-full border-collapse">
                <thead className="bg-gray-100">
                  <tr className="text-left text-sm text-gray-600">
                    <th className="p-3 border-b">Kod</th>
                    <th className="p-3 border-b">Ürün Adı</th>
                    <th className="p-3 border-b">Tür</th>
                    <th className="p-3 border-b">Depo</th>
                    <th className="p-3 border-b">Durum</th>
                    <th className="p-3 border-b">Adet</th>
                    <th className="p-3 border-b text-center">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-gray-50 text-sm">
                      <td className="p-3">{item.item_code}</td>
                      <td className="p-3 font-medium">{item.display_name}</td>
                      <td className="p-3">{item.item_class?.name}</td>
                      <td className="p-3">{item.warehouse?.name}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${item.status === 'Good' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="p-3 font-bold">{item.available_qty}</td>
                      <td className="p-3 flex space-x-3 justify-center">
                        <button 
                          onClick={() => handleQuantityUpdate(item.id, item.available_qty)}
                          className="text-blue-500 hover:text-blue-700 underline text-xs"
                        >
                          Adet Güncelle
                        </button>
                        {userRole === "admin" && (
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="text-red-500 hover:text-red-700 underline text-xs"
                          >
                            Sil
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-md">
              <button 
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className={`px-4 py-2 rounded border ${page === 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-100 text-blue-600'}`}
              >
                Önceki
              </button>
              <span className="text-sm text-gray-600">Sayfa {page} / {totalPages}</span>
              <button 
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
                className={`px-4 py-2 rounded border ${page === totalPages ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-100 text-blue-600'}`}
              >
                Sonraki
              </button>
            </div>
          </>
        )}
      </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white p-6 rounded-lg w-full max-w-md my-8">
            <h2 className="text-xl font-bold mb-4">Yeni Ürün Ekle</h2>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              
              <div>
                <label className="block text-sm text-gray-700">Ürün Kodu (Benzersiz)</label>
                <input type="text" required value={newItem.item_code} onChange={(e) => setNewItem({...newItem, item_code: e.target.value})} className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Örn: URUN001" />
              </div>
              
              <div>
                <label className="block text-sm text-gray-700">Ürün Adı</label>
                <input type="text" required value={newItem.display_name} onChange={(e) => setNewItem({...newItem, display_name: e.target.value})} className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Örn: Pro Cihaz 42X Siyah" />
              </div>
              
              <div>
                <label className="block text-sm text-gray-700">Adet</label>
                <input type="number" required min="0" value={newItem.available_qty} onChange={(e) => setNewItem({...newItem, available_qty: Number(e.target.value), on_hand_qty: Number(e.target.value)})} className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label className="block text-sm text-gray-700">Tür</label>
                <select value={newItem.class_id} onChange={(e) => setNewItem({...newItem, class_id: Number(e.target.value)})} className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700">Depo</label>
                <select value={newItem.warehouse_id} onChange={(e) => setNewItem({...newItem, warehouse_id: Number(e.target.value)})} className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  {warehouses.map((wh) => (
                    <option key={wh.id} value={wh.id}>{wh.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700">Durum</label>
                <select value={newItem.status} onChange={(e) => setNewItem({...newItem, status: e.target.value})} className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="Good">Good</option>
                  <option value="NG">NG</option>
                  <option value="RMA NG">RMA NG</option>
                  <option value="Satış Depo">Satış Depo</option>
                  <option value="Teşhir Depo">Teşhir Depo</option>
                  <option value="Açık Kutu Depo">Açık Kutu Depo</option>
                  <option value="YARIMAMUL">Yarımamul</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors">İptal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">Kaydet</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}