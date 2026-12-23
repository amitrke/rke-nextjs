import type { GetStaticPaths, GetStaticProps } from 'next'
import Newspaper from '../../../components/weekly/Newspaper'
import { hasEdition, listEditionDates, readEdition, WeeklyEdition } from '../../../lib/weeklyEditions'

type Props = { edition: WeeklyEdition; dates: string[]; otherHref: string }

export default function WeeklyHindiByDate(props: Props) {
  return <Newspaper {...props} lang="hi" />
}

const hindiDates = () => listEditionDates().filter((date) => hasEdition(date, 'hi'))

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: hindiDates().map((date) => ({ params: { date } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const dates = hindiDates()
  const date = String(params?.date)
  // Only known dates reach the file system.
  if (!dates.includes(date)) return { notFound: true }
  return { props: { edition: readEdition(date, 'hi'), dates, otherHref: `/weekly/${date}` } }
}
