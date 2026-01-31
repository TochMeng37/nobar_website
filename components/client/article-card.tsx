'use client';

import { MessageCircle } from 'lucide-react';
import Image from 'next/image';

interface ArticleCardProps {
  image: string;
  title: string;
  author: string;
  comments?: number;
  featured?: boolean;
}

export function ArticleCard({
  image,
  title,
  author,
  comments = 0,
  featured = false,
}: ArticleCardProps) {
  if (featured) {
    return (
      <article className="bg-gray-800 rounded-lg overflow-hidden hover:shadow-lg transition">
        <div className="relative h-64 w-full">
          <Image
            src={image || "/placeholder.svg"}
            alt={title}
            fill
            className="object-cover"
          />
        </div>
        <div className="p-5">
          <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">{title}</h3>
          <p className="text-gray-400 text-sm mb-4 line-clamp-3">
            Transfer bintang di Januari tak menjamin mereka bisa langsung debut di Eropa. Ada regulasi UEFA yang sering luput dan perhatian. Seperti apa aturannya?
          </p>
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">{author}</span>
            <div className="flex items-center gap-1 text-gray-400">
              <MessageCircle className="w-4 h-4" />
              <span className="text-xs">{comments}</span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-gray-800 rounded-lg overflow-hidden hover:shadow-lg transition h-full flex flex-col">
      <div className="relative h-40 w-full">
        <Image
          src={image || "/placeholder.svg"}
          alt={title}
          fill
          className="object-cover"
        />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-sm font-bold text-white mb-2 line-clamp-2 flex-grow">{title}</h3>
        <div className="flex items-center justify-between pt-3 border-t border-gray-700">
          <span className="text-gray-400 text-xs">{author}</span>
          <div className="flex items-center gap-1 text-gray-400">
            <MessageCircle className="w-3 h-3" />
            <span className="text-xs">{comments}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
