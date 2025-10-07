export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">
          UMKM Tidak Ditemukan
        </h2>
        <p className="text-gray-600 mb-6">
          Halaman yang Anda cari tidak tersedia
        </p>
        <a
          href="/"
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
        >
          Kembali ke Beranda
        </a>
      </div>
    </div>
  );
}