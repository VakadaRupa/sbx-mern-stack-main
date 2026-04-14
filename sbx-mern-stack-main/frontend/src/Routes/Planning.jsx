import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import {
    ProtectedRoute,
    LoginForm,
    RegisterForm,
} from "../components";
import {
    DesignForm,
    DevelopmentForm,
    ProductionForm,
    PurchaseForm,
    InventoryForm,
    QualityControlForm,
    WarehouseForm,
    BillingForm,
    ImportForm,
    ResearchForm,
    ReportsForm,
    DocumentsForm,
    PlanningForm,
} from "../planning";
import { BatchTest } from "../sidebar/BatchTest";
import { BatchManager } from "../batch_production/batch/BatchManager";
import { DeviceManager } from "../batch_production/Device/DeviceManager";
import { TestManager } from "../batch_production/electricalTest/TestManager";
import { AssemblyTestManager } from "../batch_production/assemblyTest/AssemblyTestManager";
import { FunctionalTestManager } from "../batch_production/functionalTest/FunctionalTestManager";
import { SystemTestManager } from "../batch_production/systemTest/SystemTestManager";
import { ObservationReportManager } from "../batch_production/observationReport/ObservationReportManager";
import { ReworkRecordManager } from "../batch_production/reworkRecords/ReworkRecordManager";
import { LabelingRecordManager } from "../batch_production/labelingRecords/LabelingRecordManager";
import { PackingManager } from "../batch_production/packing/PackingManager";
import { QCApprovalManager } from "../batch_production/qcApprovals/QCApprovalManager";
import { QuarantineManager } from "../batch_production/quarantine/QuarantineManager";
import { WarehouseManager } from "../batch_production/warehouse/WarehouseManager";
import { ReleaseManager } from "../batch_production/releaseRecords/ReleaseManager";
import HomeCards from "../components/HomeCards";
import { useAuth } from "../context/AuthContext";

function Planning() {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return (
            <Routes>

                <Route path="/login" element={<LoginForm />} />
                <Route path="/register" element={<RegisterForm />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    return (

        <div >

            <Routes>
                <Route
                    path="/design"
                    element={
                        <ProtectedRoute>
                            <DesignForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/development"
                    element={
                        <ProtectedRoute>
                            <DevelopmentForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/production"
                    element={
                        <ProtectedRoute>
                            <ProductionForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/purchase"
                    element={
                        <ProtectedRoute>
                            <PurchaseForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/inventory"
                    element={
                        <ProtectedRoute>
                            <InventoryForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/quality"
                    element={
                        <ProtectedRoute>
                            <QualityControlForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/warehouse"
                    element={
                        <ProtectedRoute>
                            <WarehouseManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/warehouse-order"
                    element={
                        <ProtectedRoute>
                            <WarehouseForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/billing"
                    element={
                        <ProtectedRoute>
                            <BillingForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/import"
                    element={
                        <ProtectedRoute>
                            <ImportForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/research"
                    element={
                        <ProtectedRoute>
                            <ResearchForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute>
                            <ReportsForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/documents"
                    element={
                        <ProtectedRoute>
                            <DocumentsForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/planning"
                    element={
                        <ProtectedRoute>
                            <PlanningForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/batch-test"
                    element={
                        <ProtectedRoute>
                            <BatchManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/batch-test/devices"
                    element={
                        <ProtectedRoute>
                            <DeviceManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/batch-test/devices/:record_id"
                    element={
                        <ProtectedRoute>
                            <DeviceManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/batch-test/tests"
                    element={
                        <ProtectedRoute>
                            <TestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/batch-test/tests/:record_id"
                    element={
                        <ProtectedRoute>
                            <TestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/electrical-tests"
                    element={
                        <ProtectedRoute>
                            <TestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/electrical-tests/:record_id"
                    element={
                        <ProtectedRoute>
                            <TestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/assembly-tests"
                    element={
                        <ProtectedRoute>
                            <AssemblyTestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/assembly-tests/:record_id"
                    element={
                        <ProtectedRoute>
                            <AssemblyTestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/functional-tests"
                    element={
                        <ProtectedRoute>
                            <FunctionalTestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/functional-tests/:record_id"
                    element={
                        <ProtectedRoute>
                            <FunctionalTestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/system-tests"
                    element={
                        <ProtectedRoute>
                            <SystemTestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/system-tests/:record_id"
                    element={
                        <ProtectedRoute>
                            <SystemTestManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/observation-reports"
                    element={
                        <ProtectedRoute>
                            <ObservationReportManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/observation-reports/:record_id"
                    element={
                        <ProtectedRoute>
                            <ObservationReportManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/rework-records"
                    element={
                        <ProtectedRoute>
                            <ReworkRecordManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/rework-records/:record_id"
                    element={
                        <ProtectedRoute>
                            <ReworkRecordManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/labeling"
                    element={
                        <ProtectedRoute>
                            <LabelingRecordManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/labeling/:record_id"
                    element={
                        <ProtectedRoute>
                            <LabelingRecordManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/packing"
                    element={
                        <ProtectedRoute>
                            <PackingManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/packing/:record_id"
                    element={
                        <ProtectedRoute>
                            <PackingManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/qc-approvals"
                    element={
                        <ProtectedRoute>
                            <QCApprovalManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/qc-approvals/:record_id"
                    element={
                        <ProtectedRoute>
                            <QCApprovalManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/quarantine"
                    element={
                        <ProtectedRoute>
                            <QuarantineManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/quarantine/:record_id"
                    element={
                        <ProtectedRoute>
                            <QuarantineManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/warehouse"
                    element={
                        <ProtectedRoute>
                            <WarehouseManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/warehouse/:record_id"
                    element={
                        <ProtectedRoute>
                            <WarehouseManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/releases"
                    element={
                        <ProtectedRoute>
                            <ReleaseManager />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/releases/:record_id"
                    element={
                        <ProtectedRoute>
                            <ReleaseManager />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <HomeCards />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>

        </div>
    );
}
export default Planning;