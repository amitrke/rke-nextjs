import type { GetStaticProps } from 'next'
import Newspaper from '../../../components/weekly/Newspaper'
import { hasEdition, listEditionDates, readEdition, WeeklyEdition } from '../../../lib/weeklyEditions'

type Props = { edition: WeeklyEdition; dates: string[]; otherHref: string }

export default function WeeklyHindi(props: Props) {
  return <Newspaper {...props} lang="hi" />
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const dates = listEditionDates().filter((date) => hasEdition(date, 'hi'))
  if (!dates.length) return { notFound: true }
  return { props: { edition: readEdition(dates[0], 'hi'), dates, otherHref: '/weekly' } }
}
