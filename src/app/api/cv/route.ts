import { NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';
import { formatMonth } from '@/lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const INK = '#0b1a14';
const BODY = '#233029';
const MUTED = '#5b6b64';
const LIME_DARK = '#15803d';
const LIME = '#1fbf7a';
const LINE = '#d5e6dd';
const LEFT = 50;
const WIDTH = 495;

function safeFilename(name: string) {
  const slug = name
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'CV'}-CV.pdf`;
}

export async function GET() {
  let buffer: Buffer;
  let filename = 'CV.pdf';
  try {
    const [settings, experience, categories, projects] = await Promise.all([
      getSettings(),
      prisma.experienceItem.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }],
      }),
      prisma.skillCategory.findMany({
        orderBy: { sortOrder: 'asc' },
        include: { skills: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] } },
      }),
      prisma.project.findMany({
        where: { published: true },
        orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { title: 'asc' }],
        select: { title: true, tagline: true, techStack: true, githubRepo: true, liveUrl: true },
        take: 6,
      }),
    ]);

    filename = safeFilename(settings.display_name);

    buffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 0, bottom: 0, left: 0, right: 0 },
        info: {
          Title: `${settings.display_name} — ${settings.role_title}`,
          Author: settings.display_name,
          Subject: 'Curriculum Vitae',
          Creator: siteUrl,
        },
      });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageBottom = () => doc.page.height - 56;
      let y = 0;

      const ensure = (needed: number) => {
        if (y + needed > pageBottom()) {
          doc.addPage();
          y = 56;
        }
      };

      const sectionTitle = (label: string) => {
        ensure(46);
        y += 8;
        doc.font('Helvetica-Bold').fontSize(10.5).fillColor(LIME_DARK);
        doc.text(label.toUpperCase(), LEFT, y, { width: WIDTH, characterSpacing: 1.2 });
        y = doc.y + 4;
        doc.rect(LEFT, y, 30, 2.5).fill(LIME);
        y += 14;
      };

      // ------------------------------------------------------------------ Header
      doc.rect(0, 0, doc.page.width, 148).fill('#07100a');
      doc.rect(0, 0, doc.page.width, 4).fill(LIME);
      doc.font('Helvetica-Bold').fontSize(28).fillColor('#f3f7ef');
      doc.text(settings.display_name, LEFT, 40, { width: WIDTH });
      doc.font('Helvetica').fontSize(13).fillColor('#b4f03c');
      doc.text(settings.role_title, LEFT, 76, { width: WIDTH });

      const contacts = [settings.contact_email, settings.phone, settings.location, settings.github_username ? `github.com/${settings.github_username}` : ''].filter(Boolean);
      doc.font('Helvetica').fontSize(9.5).fillColor('#c2cec0');
      doc.text(contacts.join('   ·   '), LEFT, 106, { width: WIDTH, lineBreak: false, ellipsis: true });

      y = 172;

      // ---------------------------------------------------------------- Summary
      doc.font('Helvetica').fontSize(10.5).fillColor(BODY);
      doc.text(settings.site_tagline, LEFT, y, { width: WIDTH, lineGap: 3 });
      y = doc.y;

      // ------------------------------------------------------------- Experience
      if (experience.length > 0) {
        sectionTitle('Experience');
        for (const item of experience) {
          ensure(64);
          const range = `${formatMonth(item.startDate)} — ${formatMonth(item.endDate)}`;
          doc.font('Helvetica-Bold').fontSize(10.5).fillColor(INK);
          doc.text(item.role, LEFT, y, { width: WIDTH - 132, lineGap: 1 });
          const roleBottom = doc.y;
          doc.font('Helvetica').fontSize(8.5).fillColor(MUTED);
          doc.text(range, LEFT + WIDTH - 130, y + 1.5, { width: 130, align: 'right' });
          y = Math.max(roleBottom, y + 12) + 1;
          doc.font('Helvetica-Oblique').fontSize(9.5).fillColor(LIME_DARK);
          doc.text([item.organization, item.location].filter(Boolean).join(' · '), LEFT, y, { width: WIDTH });
          y = doc.y + 3;
          doc.font('Helvetica').fontSize(9.5).fillColor(BODY);
          doc.text(item.summary, LEFT, y, { width: WIDTH, lineGap: 2 });
          y = doc.y;
          if (item.highlights.length > 0) {
            y += 3;
            for (const h of item.highlights.slice(0, 4)) {
              ensure(16);
              doc.fillColor(LIME_DARK).text('•', LEFT + 2, y, { width: 10, lineBreak: false });
              doc.fillColor(BODY).fontSize(9).text(h, LEFT + 14, y, { width: WIDTH - 14, lineGap: 1.5 });
              y = doc.y + 1.5;
            }
          }
          y += 9;
        }
      }

      // ----------------------------------------------------------------- Skills
      if (categories.length > 0) {
        sectionTitle('Skills');
        for (const cat of categories) {
          ensure(34);
          doc.font('Helvetica-Bold').fontSize(9.8).fillColor(INK);
          doc.text(cat.name, LEFT, y, { width: WIDTH });
          y = doc.y + 2;
          doc.font('Helvetica').fontSize(9.3).fillColor(BODY);
          doc.text(cat.skills.map((s) => s.name).join('  ·  '), LEFT, y, { width: WIDTH, lineGap: 2 });
          y = doc.y + 8;
        }
      }

      // ------------------------------------------------------- Selected projects
      if (projects.length > 0) {
        sectionTitle('Selected projects');
        for (const p of projects) {
          ensure(44);
          doc.font('Helvetica-Bold').fontSize(10.2).fillColor(INK);
          doc.text(p.title, LEFT, y, { width: WIDTH });
          y = doc.y + 1;
          doc.font('Helvetica').fontSize(9.3).fillColor(BODY);
          doc.text(p.tagline, LEFT, y, { width: WIDTH, lineGap: 1.5 });
          y = doc.y + 1.5;
          const links = [p.githubRepo ? `github.com/${p.githubRepo}` : '', p.liveUrl ?? ''].filter(Boolean).join('  ·  ');
          if (p.techStack.length > 0 || links) {
            doc.font('Helvetica-Oblique').fontSize(8.3).fillColor(MUTED);
            const tech = p.techStack.slice(0, 6).join(', ');
            doc.text([tech, links].filter(Boolean).join('  —  '), LEFT, y, { width: WIDTH, lineGap: 1 });
            y = doc.y;
          }
          y += 9;
        }
      }

      // ----------------------------------------------------------------- Footer
      ensure(40);
      doc.moveTo(LEFT, y + 4).lineTo(LEFT + WIDTH, y + 4).lineWidth(0.6).strokeColor(LINE).stroke();
      doc.font('Helvetica').fontSize(8).fillColor(MUTED);
      doc.text(
        `Generated from ${siteUrl.replace(/^https?:\/\//, '')} — live version always reflects the latest portfolio data.`,
        LEFT,
        y + 12,
        { width: WIDTH, align: 'center' },
      );

      doc.end();
    });
  } catch (err) {
    console.error('CV generation failed:', err);
    return NextResponse.json({ error: 'Unable to generate the CV right now.' }, { status: 503 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
