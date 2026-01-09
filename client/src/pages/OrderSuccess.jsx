import { Link, useSearchParams } from "react-router-dom";

export default function OrderSuccess() {
  const [sp] = useSearchParams();
  const id = sp.get("id");
  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200">
      <div className="text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold mb-8">สั่งซื้อสำเร็จ!</h1>
        <Link
          className="btn bg-gray-700 hover:bg-gray-800 text-white border-none px-8 py-4 text-xl rounded-lg shadow-lg mt-6 animate-bounce"
          to="/"
        >
          กลับไปหน้าแรก
        </Link>
      </div>
    </div>
  );
}
