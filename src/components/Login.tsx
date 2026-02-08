import { useState } from 'react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

interface LoginProps {
    onLoginSuccess: () => void;
}

const Login = ({ onLoginSuccess }: LoginProps) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // Check if the entered password exists as a document ID in 'access_codes' collection
            // Assumes user creates a collection 'access_codes' and adds documents where ID is the password
            const docRef = doc(db, "access_codes", password);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                onLoginSuccess();
            } else {
                setError('Mật khẩu không đúng hoặc không tồn tại.');
            }
        } catch (err) {
            console.error(err);
            setError('Lỗi kết nối đến cơ sở dữ liệu.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-[#2f3136] text-white">
            <div className="bg-[#202225] p-8 rounded-lg shadow-lg w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-[#5865f2]">Đăng nhập</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Mật khẩu truy cập</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#2f3136] text-white px-4 py-2 rounded border border-[#202225] focus:border-[#5865f2] outline-none transition-colors"
                            placeholder="Nhập mật khẩu..."
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full bg-[#5865f2] hover:bg-[#4752c4] text-white font-bold py-2 px-4 rounded transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? 'Đang kiểm tra...' : 'Truy cập'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
