import { ButtonGroup } from "@/components/ui/button";
import ActiveFilterBanner from "./active-filter-banner";
import FiltersPanel from "./filters-panel";
import HomeHeaderContextProvider from "./header-context";
import MonthDrawer from "./month-drawer";
import HomeSearchBar from "./search-bar";
import WeekDays from "./week-days";
import WeekDrawer from "./week-drawer";
import YearDrawer from "./year-drawer";
import { View } from "react-native";

export default function HomeHeader() {
  return (
    <HomeHeaderContextProvider>
      <HomeSearchBar />
      <FiltersPanel>
        <ButtonGroup className="w-full items-center" space="xs">
          <YearDrawer />
          <MonthDrawer />
          <WeekDrawer />
        </ButtonGroup>
        <WeekDays />
      </FiltersPanel>
      <ActiveFilterBanner />
    </HomeHeaderContextProvider>
  );
}
