import { useState } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import WeeklyAvailabilityForm from '@/module/availability/components/WeeklyAvailabilityForm'
import CalendarSessionsPanel from '@/module/bookings/components/CalendarSessionsPanel'
import { CALENDAR_TABS, CalendarTab } from '@/module/bookings/constants'

export const CalendarSection = () => {
  const [selectedTab, setSelectedTab] = useState<CalendarTab>(
    CalendarTab.CALENDAR
  )

  return (
    <section className="space-y-3">
      <Tabs
        value={selectedTab}
        onValueChange={(value) => setSelectedTab(value as CalendarTab)}
        className="space-y-4"
      >
        <TabsList className="scrollbar-hide mx-auto h-12 w-full max-w-md justify-center gap-1 overflow-x-auto rounded-lg bg-muted p-1 shadow-sm">
          {CALENDAR_TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-muted-foreground data-[state=active]:bg-pastel-pink/70 data-[state=active]:text-party-charcoal md:text-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={CalendarTab.CALENDAR}>
          <CalendarSessionsPanel />
        </TabsContent>

        <TabsContent value={CalendarTab.AVAILABILITY}>
          <WeeklyAvailabilityForm />
        </TabsContent>
      </Tabs>
    </section>
  )
}

export default CalendarSection
