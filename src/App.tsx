import { handwashing } from './features/handwashing/data/handwashing.content'
import { Experience } from './features/journey/Experience'
import { JourneyProvider } from './features/journey/JourneyContext'

export default function App() {
  return (
    <JourneyProvider procedure={handwashing}>
      <Experience />
    </JourneyProvider>
  )
}
