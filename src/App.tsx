/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { HabitStoreProvider } from './context/HabitStoreContext';
import { HabitCarouselApp } from './components/HabitCarouselApp';

export default function App() {
  return (
    <ErrorBoundary>
      <HabitStoreProvider>
        <HabitCarouselApp />
      </HabitStoreProvider>
    </ErrorBoundary>
  );
}
