import DashboardController from './DashboardController'
import SupplierController from './SupplierController'
import SupplierDocumentController from './SupplierDocumentController'
import ProcurementController from './ProcurementController'
import LotController from './LotController'
import ActivityLogController from './ActivityLogController'
import UserController from './UserController'
import Settings from './Settings'
const Controllers = {
    DashboardController: Object.assign(DashboardController, DashboardController),
SupplierController: Object.assign(SupplierController, SupplierController),
SupplierDocumentController: Object.assign(SupplierDocumentController, SupplierDocumentController),
ProcurementController: Object.assign(ProcurementController, ProcurementController),
LotController: Object.assign(LotController, LotController),
ActivityLogController: Object.assign(ActivityLogController, ActivityLogController),
UserController: Object.assign(UserController, UserController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers