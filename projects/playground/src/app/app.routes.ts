import type { Routes } from "@angular/router";
import { ComponentDocViewComponent } from "./views/component-doc-view.component";
import { HomeViewComponent } from "./views/home-view.component";
import { NotFoundViewComponent } from "./views/not-found-view.component";

export const routes: Routes = [
  {
    path: "",
    component: HomeViewComponent,
    title: "js-components-angular — Living Documentation & Playground",
  },
  {
    path: "components/:slug",
    component: ComponentDocViewComponent,
  },
  {
    path: "**",
    component: NotFoundViewComponent,
    title: "Page Not Found | @steelmasterj/js-components-angular",
  },
];
