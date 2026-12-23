import type { GetStaticPaths, GetStaticProps } from 'next'
import Newspaper from '../../components/weekly/Newspaper'
import { hasEdition, listEditionDates, readEdition, WeeklyEdition } from '../../lib/weeklyEditions'

type Props = { edition: WeeklyEdition; dates: string[]; otherHref: string | null }

export default function WeeklyByDate(props: Props) {
  return <Newspaper {...props} />
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: listEditionDates().map((date) => ({ params: { date } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const dates = listEditionDates()
  const date = String(params?.date)
  // Only known dates reach the file system.
  if (!dates.includes(date)) return { notFound: true }
  const otherHref = hasEdition(date, 'hi') ? `/weekly/hi/${date}` : null
  return { props: { edition: readEdition(date), dates, otherHref } }
}
