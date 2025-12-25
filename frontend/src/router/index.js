import { createRouter, createWebHistory } from "vue-router";
import LoginPage from "@/view/LoginPage.vue";
import UserStatus from "@/view/userStatus.vue";

const routes = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "login",
      component: LoginPage,
    },
    {
      path: "/deletion",
      name: "deletion",
      component: UserStatus,
    },
  ],
});

export default routes;
