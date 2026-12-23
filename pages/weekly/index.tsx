import type { GetStaticProps } from 'next'
import Newspaper from '../../components/weekly/Newspaper'
import { hasEdition, listEditionDates, readEdition, WeeklyEdition } from '../../lib/weeklyEditions'

type Props = { edition: WeeklyEdition; dates: string[]; otherHref: string | null }

export default function Weekly(props: Props) {
  return <Newspaper {...props} />
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const dates = listEditionDates()
  if (!dates.length) return { notFound: true }
  const otherHref = hasEdition(dates[0], 'hi') ? '/weekly/hi' : null
  return { props: { edition: readEdition(dates[0]), dates, otherHref } }
}
