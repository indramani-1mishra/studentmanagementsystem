"use client"

import { useState } from "react";
import { FiUser, FiMail, FiHash, FiBook, FiPhone, FiSave, FiX, FiCheckCircle } from "react-icons/fi";

function Page() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [rollNumber, setRollNumber] = useState("");
    const [classValue, setClassValue] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess(false);

        try {
            const response = await fetch("/api/students", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    email,
                    rollNumber,
                    class: classValue,
                    phone
                }),
            });

            const data = await response.json();

            if (response.ok) {
                console.log(data);
                setSuccess(true);
                // Reset form
                setName("");
                setEmail("");
                setRollNumber("");
                setClassValue("");
                setPhone("");

                // Hide success message after 3 seconds
                setTimeout(() => setSuccess(false), 3000);
            } else {
                setError(data.message || "Failed to add student");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setName("");
        setEmail("");
        setRollNumber("");
        setClassValue("");
        setPhone("");
        setError("");
        setSuccess(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">

                {/* Header */}
                <div className="bg-white rounded-t-2xl shadow-xl p-6 md:p-8 border-b-4 border-gradient-to-r from-blue-600 to-purple-600">
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mb-4">
                            <FiUser className="text-3xl text-white" />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                            Add New Student
                        </h1>
                        <p className="text-gray-600">Fill in the details to register a student</p>
                    </div>
                </div>

                {/* Success Message */}
                {success && (
                    <div className="bg-green-50 border-l-4 border-green-500 p-4 mx-6 mt-6 rounded-lg flex items-center gap-3 animate-bounce">
                        <FiCheckCircle className="text-2xl text-green-600" />
                        <div>
                            <p className="font-semibold text-green-800">Success!</p>
                            <p className="text-sm text-green-700">Student added successfully</p>
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-6 mt-6 rounded-lg">
                        <p className="font-semibold text-red-800">Error!</p>
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-b-2xl shadow-xl p-6 md:p-8">
                    <div className="space-y-5">

                        {/* Name Input */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                                <input
                                    type="text"
                                    placeholder="Enter student name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {/* Email & Roll Number Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Email Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Email Address <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                                    <input
                                        type="email"
                                        placeholder="student@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {/* Roll Number Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Roll Number <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <FiHash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                                    <input
                                        type="text"
                                        placeholder="e.g., 101"
                                        value={rollNumber}
                                        onChange={(e) => setRollNumber(e.target.value)}
                                        required
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Class & Phone Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Class Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Class <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <FiBook className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                                    <input
                                        type="text"
                                        placeholder="e.g., 10th A"
                                        value={classValue}
                                        onChange={(e) => setClassValue(e.target.value)}
                                        required
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {/* Phone Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Phone Number <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                                    <input
                                        type="tel"
                                        placeholder="+91 1234567890"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                        pattern="[0-9+\s-]+"
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Adding...
                                    </>
                                ) : (
                                    <>
                                        <FiSave className="text-xl" />
                                        Add Student
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleReset}
                                className="flex-1 flex items-center justify-center gap-2 bg-gray-200 text-gray-700 px-6 py-3.5 rounded-xl font-semibold hover:bg-gray-300 transition-all duration-300"
                            >
                                <FiX className="text-xl" />
                                Reset Form
                            </button>
                        </div>

                        {/* Helper Text */}
                        <p className="text-center text-sm text-gray-500 pt-2">
                            All fields marked with <span className="text-red-500">*</span> are required
                        </p>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Page;