// One-page, ATS-friendly résumé PDF rendered from the content layer with @react-pdf/renderer.
import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { site } from '@/content/site'
import { certifications, education, experiences, formatPeriod, skillCategories } from '@/content/resume'
import { projects } from '@/lib/content'
import { hostOf } from '@/lib/utils'

const ink = '#111318'
const muted = '#4a4f5c'
const accent = '#0f7a52'
const rule = '#d9dce2'

const s = StyleSheet.create({
  page: {
    paddingVertical: 34,
    paddingHorizontal: 40,
    fontFamily: 'Helvetica',
    fontSize: 9.2,
    color: ink,
    lineHeight: 1.4,
  },
  name: { fontSize: 22, fontFamily: 'Helvetica-Bold', letterSpacing: -0.4 },
  role: { fontSize: 11, color: muted, marginTop: 2 },
  contact: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, color: muted, fontSize: 8.6 },
  link: { color: accent, textDecoration: 'none' },
  section: { marginTop: 12, paddingTop: 8, borderTopWidth: 0.6, borderTopColor: rule },
  h: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: accent,
    marginBottom: 5,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  bold: { fontFamily: 'Helvetica-Bold' },
  small: { fontSize: 8.4, color: muted },
  bullet: { flexDirection: 'row', marginTop: 2.2 },
  dot: { width: 9, color: accent },
  bulletText: { flex: 1 },
})

export function ResumeDocument() {
  return (
    <Document
      title={`${site.name} — Résumé`}
      author={site.name}
      subject={site.role}
      keywords={skillCategories.flatMap((c) => c.skills).join(', ')}
    >
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{site.name}</Text>
        <Text style={s.role}>{site.role}</Text>
        <View style={s.contact}>
          <Link src={`mailto:${site.email}`} style={s.link}>
            {site.email}
          </Link>
          <Text>{'  ·  '}</Text>
          <Link src={site.url} style={s.link}>
            {hostOf(site.url)}
          </Link>
          <Text>{'  ·  '}</Text>
          <Link src={site.social.linkedin} style={s.link}>
            {hostOf(site.social.linkedin)}
          </Link>
          <Text>{'  ·  '}</Text>
          <Link src={site.social.github} style={s.link}>
            {hostOf(site.social.github)}
          </Link>
          <Text>{`  ·  ${site.location.city}, ${site.location.country}`}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.h}>Summary</Text>
          <Text>{site.summary}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.h}>Experience</Text>
          {experiences.map((e) => (
            <View key={e.id}>
              <View style={s.rowBetween}>
                <Text>
                  <Text style={s.bold}>{e.title}</Text> · {e.company}, {e.location}
                </Text>
                <Text style={s.small}>{formatPeriod(e.start, e.end)}</Text>
              </View>
              {e.highlights.map((h) => (
                <View key={h.text} style={s.bullet}>
                  <Text style={s.dot}>–</Text>
                  <Text style={s.bulletText}>{h.text}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.h}>Projects</Text>
          {projects.map((p) => (
            <View key={p.slug} style={{ marginBottom: 4 }}>
              <View style={s.rowBetween}>
                <Link src={`${site.url}${p.url}`} style={[s.bold, { color: ink, textDecoration: 'none' }]}>
                  {p.title}
                </Link>
                <Text style={s.small}>{p.stack.slice(0, 5).join(' · ')}</Text>
              </View>
              <Text>{p.summary}</Text>
            </View>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.h}>Skills</Text>
          {skillCategories.map((c) => (
            <Text key={c.id} style={{ marginBottom: 1.5 }}>
              <Text style={s.bold}>{c.name}: </Text>
              {c.skills.join(', ')}
            </Text>
          ))}
        </View>

        <View style={[s.section, { flexDirection: 'row', gap: 24 }]}>
          <View style={{ flex: 1.3 }}>
            <Text style={s.h}>Certifications</Text>
            {certifications.map((c) => (
              <Text key={c.id} style={{ marginBottom: 1.5 }}>
                {c.credentialUrl ? (
                  <Link src={c.credentialUrl} style={[s.link, { color: ink }]}>
                    {c.name} ({c.code})
                  </Link>
                ) : (
                  `${c.name} (${c.code})`
                )}
                <Text style={s.small}> · {c.date.slice(0, 4)}</Text>
              </Text>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.h}>Education</Text>
            {education.map((e) => (
              <View key={e.id}>
                <Text style={s.bold}>
                  {e.degree}, {e.field}
                </Text>
                <Text>{e.institution}</Text>
                <Text style={s.small}>
                  {e.start} – {e.end}
                  {e.score ? ` · ${e.score}` : ''}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  )
}
