<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0" xmlns:html="http://www.w3.org/TR/REC-html40" xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>XML Sitemap</title><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/><meta name="robots" content="noindex,follow"/>
<style>
body{font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#444;margin:0;background:#fff}
#sitemap{max-width:980px;margin:0 auto;padding:30px 20px}#sitemap__header{border-bottom:1px solid #e6e6e6;margin-bottom:20px}
h1{font-size:1.9rem;color:#a4286a;margin:0 0 10px}p{margin:0 0 10px}a{color:#a4286a;text-decoration:none}a:hover{text-decoration:underline}
table{border:none;border-collapse:collapse;width:100%}th{text-align:left;padding:10px 12px;font-size:12px;color:#222;border-bottom:2px solid #e6e6e6}td{padding:9px 12px;font-size:13px;border-bottom:1px solid #f0f0f0}tr:nth-child(even) td{background:#fafafa}
.num{text-align:right;white-space:nowrap}
</style></head>
<body><div id="sitemap"><div id="sitemap__header"><h1>XML Sitemap</h1>
<xsl:choose><xsl:when test="sitemap:sitemapindex"><p>This is an XML Sitemap, meant for consumption by search engines.</p><p>You can find more information about XML sitemaps on <a href="https://www.sitemaps.org/" target="_blank" rel="noopener noreferrer">sitemaps.org</a>.</p><p>This XML Sitemap contains <xsl:value-of select="count(sitemap:sitemapindex/sitemap:sitemap)"/> sitemap(s).</p></xsl:when>
<xsl:otherwise><p><a href="sitemap_index.xml">← Back to index</a></p><p>This XML Sitemap contains <xsl:value-of select="count(sitemap:urlset/sitemap:url)"/> URLs.</p></xsl:otherwise></xsl:choose></div>
<div id="sitemap__table"><xsl:apply-templates/></div></div></body></html></xsl:template>
<xsl:template match="sitemap:sitemapindex"><table><thead><tr><th>Sitemap</th><th class="num">Last modified</th></tr></thead><tbody><xsl:for-each select="sitemap:sitemap"><tr><td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td><td class="num"><xsl:value-of select="sitemap:lastmod"/></td></tr></xsl:for-each></tbody></table></xsl:template>
<xsl:template match="sitemap:urlset"><table><thead><tr><th>URL</th><th class="num">Images</th><th class="num">Last modified</th></tr></thead><tbody><xsl:for-each select="sitemap:url"><tr><td><a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a></td><td class="num"><xsl:value-of select="count(image:image)"/></td><td class="num"><xsl:value-of select="sitemap:lastmod"/></td></tr></xsl:for-each></tbody></table></xsl:template>
</xsl:stylesheet>
