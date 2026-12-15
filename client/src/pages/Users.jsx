import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Users = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/users")
            .then((res) => setUsers(res.data.users))
            .finally(() => setLoading(false));
    }, []);

    const handleRoleChange = async (id, role) => {
        const res = await api.put(`/users/${id}/role`, { role });
        setUsers((prev) => prev.map((u) => (u._id === id ? res.data.user : u)));
    };

    if (loading) return <div className="text-sm text-slate-500">Loading users...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                <p className="text-sm text-slate-500">Manage registered accounts and administrator roles</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                                <th className="py-3 px-4">Name</th>
                                <th className="py-3 px-4">Email</th>
                                <th className="py-3 px-4">Role</th>
                                <th className="py-3 px-4">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {users.map((u) => (
                                <tr key={u._id} className="hover:bg-slate-50/70">
                                    <td className="py-3.5 px-4 font-medium text-slate-900">{u.name}</td>
                                    <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                                    <td className="py-3.5 px-4">
                                        <select
                                            value={u.role}
                                            disabled={u._id === currentUser?._id}
                                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                            className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white disabled:opacity-60"
                                        >
                                            <option value="user">User</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>
                                    <td className="py-3.5 px-4 text-slate-500">
                                        {new Date(u.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Users;
