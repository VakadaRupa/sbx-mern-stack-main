import {
  FiEdit3,
  FiCode,
  FiHardDrive,
  FiShoppingCart,
  FiBox,
  FiCheckCircle,
  FiHome,
  FiDollarSign,
  FiCalendar,
} from "react-icons/fi";

const HomeCards = () => (
  <div className="p-8">
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-4xl font-bold mb-4" style={{ color: "#4a42d6" }}>
          Welcome to QRMS
        </h2>
        <p className="text-gray-600 mb-8 text-lg">
          Quality and Resource Management System - Select a module from the sidebar to get started.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card icon={FiEdit3} title="Design Module" text="Create and manage project designs with phases and documentation" />
          <Card icon={FiCode} title="Development Module" text="Track milestones, tasks, and development progress" />
          <Card icon={FiHardDrive} title="Production Module" text="Manage production assemblies and batch tracking" />
          <Card icon={FiShoppingCart} title="Purchase Module" text="Handle purchase orders and vendor management" />
          <Card icon={FiBox} title="Inventory Module" text="Manage inventory, stock levels, and reorders" />
          <Card icon={FiCheckCircle} title="Quality Control" text="Track quality tests and inspection results" />
          <Card icon={FiHome} title="Warehouse Module" text="Manage warehouse orders and deliveries" />
          <Card icon={FiDollarSign} title="Billing Module" text="Handle invoices and payment tracking" />
          <Card icon={FiCalendar} title="More Modules" text="Import, Research, Reports, Documents, and Planning" />
        </div>
      </div>
    </div>
  </div>
);

const Card = ({ icon: Icon, title, text }) => (
  <div className="rounded-lg p-6 hover:shadow-lg transition-shadow" style={{ backgroundColor: "#f2f3f5", border: `2px solid #4a42d6` }}>
    <Icon className="text-4xl text-blue-600 mb-2" />
    <h4 className="font-semibold text-lg mb-2" style={{ color: "#4a42d6" }}>{title}</h4>
    <p className="text-sm text-gray-600">{text}</p>
  </div>
);

export default HomeCards;
