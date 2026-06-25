import { createRouter, createWebHistory } from "vue-router"
import LoginPage from "../views/LoginPage.vue"
import Homeview from "../views/Homeview.vue"
import ReservePage from "../views/ReservePage.vue"
import CourtSchedule from "../views/CourtSchedule.vue"
import Football from "../views/Football.vue"
import DashboardAdmin from "../views/DashboardAdmin.vue"
import Badminton from "../views/Badminton.vue"
import TicketsView from '../views/TicketsView.vue'
import ManageCourtType from '../views/ManageCourtType.vue'
import NavBarAdmin from "../components/NavBarAdmin.vue"
import courtManager from '../views/courtManager.vue'


import AdminReturnTickets from '../views/AdminReturnTickets.vue'



const routes = [
  {
    path: '/courtManager',
    name: 'courtManager',
    component: courtManager
  },

  {
    path: "/",
    redirect: "/login", // 👈 เปลี่ยนหน้าแรก
  },

  {
    path: "/login",
    name: "login",
    component: LoginPage,
  },

  {
    path: "/home",
    name: "home",
    component: Homeview,
  },

  {
    path: "/reserve",
    name: "reserve",
    component: ReservePage,
  },

  

  {
  path: "/reserve/:sport",
  name: "reserve-detail",
  component: ReservePage, // หรือหน้าใหม่ก็ได้
},

  {
    path: "/court",
    name: "court",
    component: CourtSchedule,
  },

  {
    path: "/football",
    name: "football",
    component: Football,
  },

  {
    path: "/dashboard",
    name: "dashboard",
    component: DashboardAdmin,
  },
  {
    path: "/reserve/badminton",
    name: "badminton",
    component: Badminton,
  },
  {
  path: '/tickets',
  name: 'tickets',
  component: TicketsView,
},

  {
    path: '/manage-court-type',
    name: 'manage-court-type',
    component: ManageCourtType
  },
  {
    path: '/NavBarAdmin',
    name: 'NavBarAdmin',
    component: NavBarAdmin
  },
  {
    path: '/admin/return-tickets',
    name: 'admin-return-tickets',
    component: AdminReturnTickets,
  },



]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router