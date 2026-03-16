'use client';
import React, { useEffect, useState } from 'react'
import { FiEdit2, FiTrash2, FiUserPlus, FiSearch, FiLoader, FiSave } from 'react-icons/fi'
import { useRouter } from 'next/navigation'

function Page() {

    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [editId, setEditId] = useState(null)

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [className1, setClassName] = useState('')
    const [phone, setPhone] = useState('')

    const router = useRouter()

    // ================= GET STUDENTS =================
    const getStudents = async () => {

        try {

            const response = await fetch('/api/students')
            const data = await response.json()

            console.log("API DATA:", data)

            if (Array.isArray(data)) {
                setStudents(data)
            } else if (Array.isArray(data.data)) {
                setStudents(data.data)
            } else {
                setStudents([])
            }

        } catch (error) {
            console.log(error)
            setStudents([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getStudents()
    }, [])

    // ================= EDIT STUDENT =================
    const EditStudents = async (id) => {

        try {

            const response = await fetch('/api/students', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id,
                    name,
                    email,
                    class: className1,
                    phone
                })
            })

            const data = await response.json()
            console.log(data)

            setEditId(null)
            await getStudents()

        } catch (error) {
            console.log(error)
        }
    }

    // ================= DELETE =================
    const DeleteStudents = async (id) => {

        try {

            const response = await fetch('/api/students', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id })
            })

            const data = await response.json()
            console.log(data)

            await getStudents()

        } catch (error) {
            console.log(error)
        }
    }

    // ================= FILTER =================
    const filteredStudents = Array.isArray(students)
        ? students.filter(student =>
            student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.rollNumber?.toString().includes(searchTerm) ||
            student.class?.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : []

    return (

        <div className='min-h-screen bg-gray-100 p-6'>

            <div className='max-w-[1200px] mx-auto'>

                {/* HEADER */}
                <div className='bg-white p-6 rounded-xl shadow mb-6'>

                    <div className='flex justify-between items-center'>

                        <div>
                            <h1 className='text-3xl font-bold text-blue-600'>Student Management</h1>
                            <p className='text-gray-500'>Manage your students easily</p>
                        </div>

                        <button
                            onClick={() => router.push('/addStudents')}
                            className='flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg'
                        >
                            <FiUserPlus />
                            Add Student
                        </button>

                    </div>

                    {/* SEARCH */}
                    <div className='mt-4 flex items-center gap-2 border rounded-lg px-3 py-2'>
                        <FiSearch />
                        <input
                            type="text"
                            placeholder='Search student'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className='w-full outline-none'
                        />
                    </div>

                </div>


                {/* LOADING */}
                {loading ? (

                    <div className='flex flex-col items-center p-10 bg-white rounded-xl shadow'>
                        <FiLoader className='text-5xl animate-spin text-blue-600 mb-3' />
                        <p>Loading Students...</p>
                    </div>

                ) : (

                    <div className='bg-white rounded-xl shadow overflow-x-auto'>

                        <table className='w-full'>

                            <thead className='bg-blue-600 text-white'>
                                <tr>
                                    <th className='p-3 text-left'>ID</th>
                                    <th className='p-3 text-left'>Name</th>
                                    <th className='p-3 text-left'>Roll</th>
                                    <th className='p-3 text-left'>Class</th>
                                    <th className='p-3 text-left'>Email</th>
                                    <th className='p-3 text-left'>Phone</th>
                                    <th className='p-3 text-center'>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredStudents.length > 0 ? (

                                    filteredStudents.map(student => (

                                        <tr key={student.id} className='border-b'>

                                            <td className='p-3'>{student.id}</td>

                                            <td className='p-3'>
                                                {editId === student.id ? (
                                                    <input value={name} onChange={(e) => setName(e.target.value)} className='border px-2 py-1' />
                                                ) : student.name}
                                            </td>

                                            <td className='p-3'>{student.rollNumber}</td>

                                            <td className='p-3'>
                                                {editId === student.id ? (
                                                    <input value={className1} onChange={(e) => setClassName(e.target.value)} className='border px-2 py-1' />
                                                ) : student.class}
                                            </td>

                                            <td className='p-3'>
                                                {editId === student.id ? (
                                                    <input value={email} onChange={(e) => setEmail(e.target.value)} className='border px-2 py-1' />
                                                ) : student.email}
                                            </td>

                                            <td className='p-3'>
                                                {editId === student.id ? (
                                                    <input value={phone} onChange={(e) => setPhone(e.target.value)} className='border px-2 py-1' />
                                                ) : student.phone}
                                            </td>

                                            <td className='p-3 text-center'>

                                                <div className='flex justify-center gap-2'>

                                                    {editId === student.id ? (

                                                        <button
                                                            onClick={() => EditStudents(student.id)}
                                                            className='bg-green-500 text-white p-2 rounded'
                                                        >
                                                            <FiSave />
                                                        </button>

                                                    ) : (

                                                        <button
                                                            onClick={() => {
                                                                setEditId(student.id)
                                                                setName(student.name || '')
                                                                setEmail(student.email || '')
                                                                setClassName(student.class || '')
                                                                setPhone(student.phone || '')
                                                            }}
                                                            className='bg-blue-500 text-white p-2 rounded'
                                                        >
                                                            <FiEdit2 />
                                                        </button>

                                                    )}

                                                    <button
                                                        onClick={() => DeleteStudents(student.id)}
                                                        className='bg-red-500 text-white p-2 rounded'
                                                    >
                                                        <FiTrash2 />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="7" className='text-center p-8 text-gray-500'>
                                            No Students Found
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    )
}

export default Page